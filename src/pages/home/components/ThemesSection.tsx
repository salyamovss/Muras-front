import { useEffect, useRef, useState } from 'react'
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
import { pickName } from '@/shared/lib/translations'
import { Container, CoverImage, Icon, Ornament, SectionHeader, Skeleton } from '@/shared/ui'
import styles from './ThemesSection.module.css'

export function ThemesSection() {
  const { t } = useTranslation()
  const { data: categories } = useCategories()
  const counts = useCategoryMaterialCounts(categories)
  const categoryName = useCategoryName()
  const language = useUiLanguage()
  const shelf = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ start: true, end: true })

  useEffect(() => {
    const node = shelf.current
    if (!node) return
    const update = () =>
      setEdges({
        start: node.scrollLeft <= 4,
        end: node.scrollLeft + node.clientWidth >= node.scrollWidth - 4,
      })
    update()
    node.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      node.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [categories])

  if (categories?.length === 0) return null

  const scroll = (direction: 1 | -1) => {
    const node = shelf.current
    if (!node) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    node.scrollBy({
      left: direction * node.clientWidth * 0.8,
      behavior: reduce ? 'auto' : 'smooth',
    })
  }

  const showControls = !(edges.start && edges.end)

  return (
    <section className={styles.section} aria-labelledby="themes-title">
      <Container>
        <SectionHeader
          id="themes-title"
          title={t('home.themesTitle')}
          action={
            showControls && (
              <div className={styles.controls}>
                <button
                  type="button"
                  className={styles.arrow}
                  aria-label={t('home.themesPrev')}
                  disabled={edges.start}
                  onClick={() => scroll(-1)}
                >
                  <Icon name="chevronLeft" size={20} />
                </button>
                <button
                  type="button"
                  className={styles.arrow}
                  aria-label={t('home.themesNext')}
                  disabled={edges.end}
                  onClick={() => scroll(1)}
                >
                  <Icon name="chevronRight" size={20} />
                </button>
              </div>
            )
          }
        />

        <ul ref={shelf} className={styles.shelf}>
          {categories
            ? categories.map((category) => {
                const name = categoryName(category)
                const description = pickName(category.descriptions ?? {}, language)
                const count = counts[category.id]
                const cover = category.coverVersion
                  ? categoryCoverUrl(category.id, category.coverVersion)
                  : null
                return (
                  <li key={category.id} className={styles.item}>
                    <Link
                      to={`${routes.catalog}?category=${category.slug}`}
                      className={styles.card}
                    >
                      <span className={styles.cover}>
                        <CoverImage
                          src={cover}
                          className={styles.image}
                          fallback={
                            <span className={styles.placeholder} aria-hidden="true">
                              <Ornament className={styles.pattern} />
                            </span>
                          }
                        />
                      </span>
                      <span className={styles.name}>{name}</span>
                      {description && <span className={styles.description}>{description}</span>}
                      <span className={styles.count}>
                        {count !== undefined && t('materials.count', { count })}
                      </span>
                    </Link>
                  </li>
                )
              })
            : Array.from({ length: 4 }, (_, index) => (
                <li key={index} className={styles.item}>
                  <Skeleton className={styles.cover} height="auto" />
                </li>
              ))}
        </ul>
      </Container>
    </section>
  )
}
