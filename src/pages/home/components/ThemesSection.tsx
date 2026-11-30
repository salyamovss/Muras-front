import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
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
// Cards further than this from the middle one are hidden
const VISIBLE_SIDE = 4
// How far the pointer has to travel to move by one card
const DRAG_STEP = 90

export function ThemesSection() {
  const { t } = useTranslation()
  const { data: categories } = useCategories()
  const counts = useCategoryMaterialCounts(categories)
  const categoryName = useCategoryName()
  const language = useUiLanguage()
  const [brokenCovers, setBrokenCovers] = useState<string[]>([])
  const [current, setCurrent] = useState(0)
  const [dragOffset, setDragOffset] = useState(0)
  const drag = useRef({ x: 0, active: false, moved: false })

  if (categories?.length === 0) return null

  const total = categories?.length ?? 0
  const go = (index: number) => setCurrent(Math.max(0, Math.min(total - 1, index)))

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
    if (drag.current.moved) go(current - Math.round(dragOffset / DRAG_STEP))
    setDragOffset(0)
  }

  // Live position while dragging, so the stack follows the pointer
  const position = current - dragOffset / DRAG_STEP

  return (
    <section className={styles.section} aria-labelledby="themes-title">
      <Container>
        <SectionHeader align="center" id="themes-title" title={t('home.themesTitle')} />
      </Container>

      <div
        className={cx(styles.stage, dragOffset !== 0 && styles.dragging)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') go(current - 1)
          if (event.key === 'ArrowRight') go(current + 1)
        }}
      >
        {categories ? (
          <ul className={styles.list}>
            {categories.map((category, index) => {
              const offset = index - position
              const distance = Math.abs(offset)
              const name = categoryName(category)
              const count = counts[category.id]
              const isCurrent = index === current
              const description = pickName(category.descriptions ?? {}, language)
              const cover =
                category.coverVersion && !brokenCovers.includes(category.id)
                  ? categoryCoverUrl(category.id, category.coverVersion)
                  : null
              const style = {
                '--offset': offset,
                '--distance': Math.min(distance, VISIBLE_SIDE + 1),
                zIndex: 100 - Math.round(distance * 10),
              } as CSSProperties
              return (
                <li
                  key={category.id}
                  className={cx(styles.item, isCurrent && styles.current)}
                  style={style}
                  hidden={distance > VISIBLE_SIDE + 0.5}
                  aria-hidden={!isCurrent}
                >
                  <Link
                    to={`${routes.catalog}?category=${category.slug}`}
                    className={cx(styles.card, cover && styles.withCover)}
                    data-tone={TONES[index % TONES.length]}
                    draggable={false}
                    tabIndex={isCurrent ? 0 : -1}
                    onClick={(event) => {
                      if (drag.current.moved || !isCurrent) {
                        event.preventDefault()
                        if (!drag.current.moved) go(index)
                      }
                    }}
                  >
                    {cover ? (
                      <img
                        className={styles.cover}
                        src={cover}
                        alt=""
                        draggable={false}
                        loading="lazy"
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
            disabled={current === 0}
            onClick={() => go(current - 1)}
          >
            <Icon name="chevronLeft" size={20} />
          </button>
          <span className={styles.position} aria-live="polite">
            {current + 1} / {total}
          </span>
          <button
            type="button"
            className={styles.arrow}
            aria-label={t('home.themesNext')}
            disabled={current === total - 1}
            onClick={() => go(current + 1)}
          >
            <Icon name="chevronRight" size={20} />
          </button>
        </div>
      )}
    </section>
  )
}
