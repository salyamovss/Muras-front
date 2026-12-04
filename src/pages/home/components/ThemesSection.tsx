import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { categoryCoverUrl } from '@/features/categories/api'
import {
  useCategories,
  useCategoryMaterialCounts,
  useCategoryName,
} from '@/features/categories/queries'
import { routes } from '@/shared/config/routes'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { cx } from '@/shared/lib/cx'
import { pickName } from '@/shared/lib/translations'
import { Container, Icon, Ornament, SectionHeader, Skeleton } from '@/shared/ui'
import styles from './ThemesSection.module.css'

const TONES = ['ink', 'clay', 'moss', 'dusk', 'sand'] as const
const MAX_SIDE = 4
// How far the pointer has to travel to move by one card
const DRAG_STEP = 90

const mod = (value: number, size: number) => ((value % size) + size) % size

// Cards shown on each side of the middle one; with few themes fewer, so a theme is not shown twice
const sideCount = (total: number) =>
  total > 1 ? Math.min(MAX_SIDE, Math.max(1, Math.floor((total - 1) / 2))) : 0

export function ThemesSection() {
  const { t } = useTranslation()
  const { data: categories } = useCategories()
  const counts = useCategoryMaterialCounts(categories)
  const categoryName = useCategoryName()
  const language = useUiLanguage()
  const [brokenCovers, setBrokenCovers] = useState<string[]>([])
  // Not wrapped: the stack keeps moving in the same direction past the last theme
  const [current, setCurrent] = useState(0)
  const [dragOffset, setDragOffset] = useState(0)
  const drag = useRef({ x: 0, active: false, moved: false })
  const stageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const stage = stageRef.current
    if (!stage?.contains(document.activeElement)) return
    stage.querySelector<HTMLElement>('[data-current="true"]')?.focus()
  }, [current])

  if (categories?.length === 0) return null

  const total = categories?.length ?? 0
  const side = sideCount(total)

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: event.clientX, active: true, moved: false }
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current.active) return
    const dx = event.clientX - drag.current.x
    if (Math.abs(dx) > 6) {
      if (!drag.current.moved) event.currentTarget.setPointerCapture(event.pointerId)
      drag.current.moved = true
    }
    setDragOffset(dx)
  }

  const endDrag = () => {
    if (!drag.current.active) return
    drag.current.active = false
    if (drag.current.moved) setCurrent(current - Math.round(dragOffset / DRAG_STEP))
    setDragOffset(0)
  }

  // Live position while dragging, so the stack follows the pointer
  const position = total > 1 ? current - dragOffset / DRAG_STEP : current
  const base = Math.round(position)
  // One extra card on each edge stays transparent, so cards fade in instead of popping up
  const slots = total > 0 ? Array.from({ length: side * 2 + 3 }, (_, i) => base - side - 1 + i) : []

  return (
    <section className={styles.section} aria-labelledby="themes-title">
      <Container>
        <SectionHeader align="center" id="themes-title" title={t('home.themesTitle')} />
      </Container>

      <div
        ref={stageRef}
        data-reveal="fade"
        className={cx(styles.stage, dragOffset !== 0 && styles.dragging)}
        onPointerDown={total > 1 ? onPointerDown : undefined}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={(event) => {
          if (total < 2) return
          if (event.key === 'ArrowLeft') setCurrent(current - 1)
          if (event.key === 'ArrowRight') setCurrent(current + 1)
        }}
      >
        {categories ? (
          <ul className={styles.list}>
            {slots.map((slot) => {
              const index = mod(slot, total)
              const category = categories[index]
              const offset = slot - position
              const distance = Math.abs(offset)
              const name = categoryName(category)
              const count = counts[category.id]
              const isCurrent = slot === current
              const description = pickName(category.descriptions ?? {}, language)
              const cover =
                category.coverVersion && !brokenCovers.includes(category.id)
                  ? categoryCoverUrl(category.id, category.coverVersion)
                  : null
              const style = {
                '--offset': offset,
                '--distance': Math.min(distance, side + 1),
                '--fade': Math.min(Math.max(side + 1 - distance, 0), 1),
                zIndex: 100 - Math.round(distance * 10),
              } as CSSProperties
              if (total === 1 && slot !== current) return null
              return (
                <li
                  key={slot}
                  className={cx(styles.item, isCurrent && styles.current)}
                  style={style}
                  aria-hidden={!isCurrent}
                >
                  <Link
                    to={`${routes.catalog}?category=${category.slug}`}
                    className={cx(styles.card, cover && styles.withCover)}
                    data-tone={TONES[index % TONES.length]}
                    data-current={isCurrent}
                    draggable={false}
                    tabIndex={isCurrent ? 0 : -1}
                    onClick={(event) => {
                      if (drag.current.moved || !isCurrent) {
                        event.preventDefault()
                        if (!drag.current.moved) setCurrent(slot)
                      }
                    }}
                  >
                    {cover ? (
                      <img
                        className={styles.cover}
                        src={cover}
                        alt=""
                        draggable={false}
                        onError={() => setBrokenCovers((ids) => [...ids, category.id])}
                      />
                    ) : (
                      <>
                        <Ornament className={styles.pattern} />
                        <span className={styles.initial} aria-hidden="true">
                          {name.charAt(0)}
                        </span>
                      </>
                    )}
                    <span className={styles.caption}>
                      <span className={styles.name}>{name}</span>
                      <span className={styles.details}>
                        {description && <span className={styles.description}>{description}</span>}
                        {count !== undefined && t('materials.count', { count })}
                        <span className={styles.open}>
                          {t('home.themesOpen')}
                          <Icon name="chevronRight" size={16} />
                        </span>
                      </span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        ) : (
          <div className={styles.placeholder}>
            <Skeleton height="100%" />
          </div>
        )}
      </div>

      {total > 1 && (
        <div className={styles.controls}>
          <button
            type="button"
            className={styles.arrow}
            aria-label={t('home.themesPrev')}
            onClick={() => setCurrent(current - 1)}
          >
            <Icon name="chevronLeft" size={20} />
          </button>
          <span className={styles.position} aria-live="polite">
            {mod(current, total) + 1} / {total}
          </span>
          <button
            type="button"
            className={styles.arrow}
            aria-label={t('home.themesNext')}
            onClick={() => setCurrent(current + 1)}
          >
            <Icon name="chevronRight" size={20} />
          </button>
        </div>
      )}
    </section>
  )
}
