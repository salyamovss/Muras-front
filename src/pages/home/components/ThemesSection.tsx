import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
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
// How far the pointer has to travel to turn the wheel by one theme
const DRAG_STEP = 80

const mod = (value: number, size: number) => ((value % size) + size) % size

export function ThemesSection() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { data: categories } = useCategories()
  const counts = useCategoryMaterialCounts(categories)
  const categoryName = useCategoryName()
  const language = useUiLanguage()
  const [brokenCovers, setBrokenCovers] = useState<string[]>([])
  // Not wrapped, so the wheel always turns the short way and never spins back
  const [turn, setTurn] = useState(0)
  const [dragOffset, setDragOffset] = useState(0)
  const drag = useRef({ x: 0, active: false, moved: false })

  if (categories?.length === 0) return null

  const total = categories?.length ?? 0
  const step = total > 0 ? 360 / total : 0
  const currentIndex = total > 0 ? mod(turn, total) : 0
  const active = categories?.[currentIndex]

  const turnTo = (index: number) => {
    let delta = mod(index - currentIndex, total)
    if (delta > total / 2) delta -= total
    setTurn(turn + delta)
  }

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
    if (drag.current.moved) setTurn(turn - Math.round(dragOffset / DRAG_STEP))
    setDragOffset(0)
  }

  const rotation = (turn - dragOffset / DRAG_STEP) * step
  const coverOf = (id: string, version?: number | null) =>
    version && !brokenCovers.includes(id) ? categoryCoverUrl(id, version) : null
  const activeCount = active ? counts[active.id] : undefined
  const activeDescription = active ? pickName(active.descriptions ?? {}, language) : ''
  const activeLink = active ? `${routes.catalog}?category=${active.slug}` : routes.catalog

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
          if (event.key === 'ArrowLeft') setTurn(turn - 1)
          if (event.key === 'ArrowRight') setTurn(turn + 1)
        }}
      >
        {categories && active ? (
          <>
            <div className={styles.ring} aria-hidden="true" />
            <ul
              className={styles.wheel}
              style={{ '--rotation': `${-rotation}deg` } as CSSProperties}
            >
              {categories.map((category, index) => {
                const isCurrent = index === currentIndex
                const cover = coverOf(category.id, category.coverVersion)
                const name = categoryName(category)
                return (
                  <li
                    key={category.id}
                    className={cx(styles.item, isCurrent && styles.current)}
                    style={{ '--angle': `${index * step}deg` } as CSSProperties}
                  >
                    <button
                      type="button"
                      className={styles.medal}
                      data-tone={TONES[index % TONES.length]}
                      aria-label={name}
                      aria-current={isCurrent}
                      tabIndex={-1}
                      draggable={false}
                      onClick={() => {
                        if (drag.current.moved) return
                        if (isCurrent) void navigate(activeLink)
                        else turnTo(index)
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
                          <span className={styles.initial}>{name.charAt(0)}</span>
                        </>
                      )}
                    </button>
                    <span className={styles.label}>{name}</span>
                  </li>
                )
              })}
            </ul>

            <div className={styles.info} aria-live="polite">
              <h3 className={styles.name}>{categoryName(active)}</h3>
              {activeDescription && <p className={styles.description}>{activeDescription}</p>}
              {activeCount !== undefined && (
                <p className={styles.count}>{t('materials.count', { count: activeCount })}</p>
              )}
              <Link to={activeLink} className={styles.open} draggable={false}>
                {t('home.themesOpen')}
                <Icon name="chevronRight" size={16} />
              </Link>
            </div>
          </>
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
            onClick={() => setTurn(turn - 1)}
          >
            <Icon name="chevronLeft" size={20} />
          </button>
          <span className={styles.position}>
            {currentIndex + 1} / {total}
          </span>
          <button
            type="button"
            className={styles.arrow}
            aria-label={t('home.themesNext')}
            onClick={() => setTurn(turn + 1)}
          >
            <Icon name="chevronRight" size={20} />
          </button>
        </div>
      )}
    </section>
  )
}
