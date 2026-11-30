import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import {
  useCategories,
  useCategoryMaterialCounts,
  useCategoryName,
} from '@/features/categories/queries'
import { routes } from '@/shared/config/routes'
import { cx } from '@/shared/lib/cx'
import { Container, Icon, Ornament, SectionHeader, Skeleton } from '@/shared/ui'
import styles from './ThemesSection.module.css'

const TONES = ['ink', 'clay', 'moss', 'dusk', 'sand'] as const
const DRAG_THRESHOLD = 6

export function ThemesSection() {
  const { t } = useTranslation()
  const { data: categories } = useCategories()
  const counts = useCategoryMaterialCounts(categories)
  const categoryName = useCategoryName()
  const trackRef = useRef<HTMLUListElement>(null)
  const drag = useRef({ x: 0, scroll: 0, moved: false, active: false })
  const [current, setCurrent] = useState(0)
  const [dragging, setDragging] = useState(false)

  // The card nearest to the middle of the track is the current one
  const updateCurrent = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const middle = track.scrollLeft + track.clientWidth / 2
    let nearest = 0
    let distance = Infinity
    Array.from(track.children).forEach((child, index) => {
      const item = child as HTMLElement
      const d = Math.abs(item.offsetLeft + item.offsetWidth / 2 - middle)
      if (d < distance) {
        distance = d
        nearest = index
      }
    })
    setCurrent(nearest)
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(updateCurrent)
    }
    track.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      track.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [updateCurrent, categories])

  const scrollTo = (index: number) => {
    const item = trackRef.current?.children[index] as HTMLElement | undefined
    item?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
  }

  // Touch scrolls natively, the mouse drags the track by hand
  const onPointerDown = (event: PointerEvent<HTMLUListElement>) => {
    if (event.pointerType !== 'mouse' || !trackRef.current) return
    drag.current = {
      x: event.clientX,
      scroll: trackRef.current.scrollLeft,
      moved: false,
      active: true,
    }
  }

  const onPointerMove = (event: PointerEvent<HTMLUListElement>) => {
    const state = drag.current
    if (!state.active || !trackRef.current) return
    const dx = event.clientX - state.x
    if (!state.moved && Math.abs(dx) > DRAG_THRESHOLD) {
      state.moved = true
      setDragging(true)
    }
    if (state.moved) trackRef.current.scrollLeft = state.scroll - dx
  }

  const endDrag = () => {
    if (!drag.current.active) return
    drag.current.active = false
    if (drag.current.moved) {
      setDragging(false)
      scrollTo(current)
    }
  }

  if (categories?.length === 0) return null

  return (
    <section className={styles.section} aria-labelledby="themes-title">
      <Container>
        <SectionHeader
          align="center"
          id="themes-title"
          eyebrow={t('home.themesEyebrow')}
          title={t('home.themesTitle')}
          lead={t('home.themesLead')}
        />
      </Container>

      <div className={styles.viewport}>
        <ul
          ref={trackRef}
          className={cx(styles.track, dragging && styles.dragging)}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
        >
          {categories
            ? categories.map((category, index) => {
                const name = categoryName(category)
                const count = counts[category.id]
                return (
                  <li
                    key={category.id}
                    className={cx(styles.item, index === current && styles.current)}
                  >
                    <Link
                      to={`${routes.catalog}?category=${category.slug}`}
                      className={styles.card}
                      data-tone={TONES[index % TONES.length]}
                      draggable={false}
                      onClick={(event) => {
                        if (drag.current.moved) event.preventDefault()
                      }}
                    >
                      <Ornament className={styles.pattern} />
                      <span className={styles.initial} aria-hidden="true">
                        {name.charAt(0)}
                      </span>
                      <span className={styles.caption}>
                        <span className={styles.name}>{name}</span>
                        {count !== undefined && (
                          <span className={styles.count}>{t('materials.count', { count })}</span>
                        )}
                      </span>
                    </Link>
                  </li>
                )
              })
            : Array.from({ length: 5 }, (_, index) => (
                <li key={index} className={styles.item}>
                  <Skeleton height="360px" />
                </li>
              ))}
        </ul>
      </div>

      {categories && categories.length > 1 && (
        <div className={styles.controls}>
          <button
            type="button"
            className={styles.arrow}
            aria-label={t('home.themesPrev')}
            disabled={current === 0}
            onClick={() => scrollTo(current - 1)}
          >
            <Icon name="chevronLeft" size={20} />
          </button>
          <span className={styles.position} aria-live="polite">
            {current + 1} / {categories.length}
          </span>
          <button
            type="button"
            className={styles.arrow}
            aria-label={t('home.themesNext')}
            disabled={current === categories.length - 1}
            onClick={() => scrollTo(current + 1)}
          >
            <Icon name="chevronRight" size={20} />
          </button>
        </div>
      )}
    </section>
  )
}
