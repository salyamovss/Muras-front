import { useTranslation } from 'react-i18next'
import { publicFileUrl } from '@/features/materials/api'
import type { MaterialFile, MaterialTypeCode } from '@/features/materials/types'
import { PdfViewer } from './PdfViewer'
import styles from './MaterialViewer.module.css'

interface MaterialViewerProps {
  slug: string
  file: MaterialFile
  kind: MaterialTypeCode
  title: string
  readOnly: boolean
}

export function MaterialViewer({ slug, file, kind, title, readOnly }: MaterialViewerProps) {
  const { t } = useTranslation()
  const src = publicFileUrl(slug, file.id)

  switch (kind) {
    case 'IMAGE':
      return (
        <img
          src={src}
          alt={title}
          className={styles.image}
          onContextMenu={readOnly ? (e) => e.preventDefault() : undefined}
        />
      )
    case 'AUDIO':
      return (
        <audio
          controls
          preload="metadata"
          src={src}
          className={styles.audioPlayer}
          controlsList={readOnly ? 'nodownload' : undefined}
        >
          {!readOnly && <a href={src}>{t('material.openFile')}</a>}
        </audio>
      )
    case 'VIDEO':
      return (
        <video
          controls
          preload="metadata"
          src={src}
          className={styles.video}
          controlsList={readOnly ? 'nodownload' : undefined}
          onContextMenu={readOnly ? (e) => e.preventDefault() : undefined}
        >
          {!readOnly && <a href={src}>{t('material.openFile')}</a>}
        </video>
      )
    default:
      return <PdfViewer key={src} src={src} title={title} />
  }
}
