import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { Button, Icon } from '@/shared/ui'
import styles from './PdfViewer.module.css'

interface PdfViewerProps {
  src: string
  title: string
}

const ZOOM_STEPS = [0.75, 1, 1.25, 1.5, 2]

// Range requests need CORS headers the API does not send, so cross-origin files are loaded whole
function isSameOrigin(src: string) {
  return new URL(src, window.location.href).origin === window.location.origin
}

async function loadPdf(src: string) {
  const pdfjs = await import('pdfjs-dist')
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default
  const sameOrigin = isSameOrigin(src)
  return pdfjs.getDocument({
    url: src,
    disableRange: !sameOrigin,
    disableStream: !sameOrigin,
  }).promise
}

export function PdfViewer({ src, title }: PdfViewerProps) {
  const { t } = useTranslation()
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null)
  const [failed, setFailed] = useState(false)
  const [zoom, setZoom] = useState(1)

  useEffect(() => {
    let cancelled = false
    let loaded: PDFDocumentProxy | null = null
    loadPdf(src)
      .then((doc) => {
        loaded = doc
        if (cancelled) void doc.loadingTask.destroy()
        else setPdf(doc)
      })
      .catch(() => !cancelled && setFailed(true))
    return () => {
      cancelled = true
      void loaded?.loadingTask.destroy()
    }
  }, [src])

  const zoomIndex = ZOOM_STEPS.indexOf(zoom)

  return (
    <section className={styles.viewer} aria-label={title}>
      <div className={styles.toolbar}>
        <span className={styles.pages}>
          {pdf ? t('material.pdf.pages', { count: pdf.numPages }) : t('material.pdf.loading')}
        </span>
        <div className={styles.zoom}>
          <Button
            variant="ghost"
            size="sm"
            aria-label={t('material.pdf.zoomOut')}
            disabled={!pdf || zoomIndex === 0}
            onClick={() => setZoom(ZOOM_STEPS[zoomIndex - 1])}
          >
            −
          </Button>
          <span className={styles.zoomValue}>{Math.round(zoom * 100)}%</span>
          <Button
            variant="ghost"
            size="sm"
            aria-label={t('material.pdf.zoomIn')}
            disabled={!pdf || zoomIndex === ZOOM_STEPS.length - 1}
            onClick={() => setZoom(ZOOM_STEPS[zoomIndex + 1])}
          >
            +
          </Button>
        </div>
      </div>

      <div className={styles.scroll}>
        {failed && (
          <p className={styles.message}>
            <Icon name="document" /> {t('material.pdf.failed')}
          </p>
        )}
        {pdf &&
          Array.from({ length: pdf.numPages }, (_, index) => (
            <PdfPage key={index} pdf={pdf} pageNumber={index + 1} zoom={zoom} />
          ))}
      </div>
    </section>
  )
}

interface PdfPageProps {
  pdf: PDFDocumentProxy
  pageNumber: number
  zoom: number
}

// Pages are drawn only when they scroll close to the viewport, long books stay light
function PdfPage({ pdf, pageNumber, zoom }: PdfPageProps) {
  const wrapper = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [visible, setVisible] = useState(pageNumber <= 2)
  const [ratio, setRatio] = useState(1.414)

  useEffect(() => {
    const node = wrapper.current
    if (!node || visible) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: '600px 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [visible])

  useEffect(() => {
    if (!visible || !canvas.current || !wrapper.current) return
    let task: { cancel: () => void } | null = null
    let cancelled = false

    void pdf.getPage(pageNumber).then((page) => {
      if (cancelled || !canvas.current || !wrapper.current) return
      const base = page.getViewport({ scale: 1 })
      setRatio(base.height / base.width)
      const width = wrapper.current.clientWidth
      const viewport = page.getViewport({ scale: width / base.width })
      const pixelRatio = window.devicePixelRatio || 1
      const target = canvas.current
      target.width = Math.floor(viewport.width * pixelRatio)
      target.height = Math.floor(viewport.height * pixelRatio)
      const render = page.render({
        canvas: target,
        viewport,
        transform: pixelRatio === 1 ? undefined : [pixelRatio, 0, 0, pixelRatio, 0, 0],
      })
      task = render
      render.promise.catch(() => undefined)
    })

    return () => {
      cancelled = true
      task?.cancel()
    }
  }, [pdf, pageNumber, visible, zoom])

  return (
    <div
      ref={wrapper}
      className={styles.page}
      style={{ width: `${zoom * 100}%`, aspectRatio: `1 / ${ratio}` }}
      onContextMenu={(event) => event.preventDefault()}
    >
      <canvas ref={canvas} className={styles.canvas} />
    </div>
  )
}
