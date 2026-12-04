import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { useCategories, useCategoryName } from '@/features/categories/queries'
import { useCountryById, useCountryName } from '@/features/countries/queries'
import { MaterialCover } from '@/features/materials/components/MaterialCover/MaterialCover'
import { getMaterialText } from '@/features/materials/lib/getMaterialText'
import type { PublicMaterial } from '@/features/materials/types'
import { routes } from '@/shared/config/routes'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { Container, Medallion, SearchForm, Skeleton } from '@/shared/ui'
import { useHomeRecommendations } from './recommendations'
import styles from './Intro.module.css'

const TOPICS_LIMIT = 8

export function Intro() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { data: categories } = useCategories()
  const categoryName = useCategoryName()
  const recommendations = useHomeRecommendations()
  const featured = recommendations.data?.[0]

  const handleSearch = (value: string) => {
    void navigate(value ? `${routes.catalog}?q=${encodeURIComponent(value)}` : routes.catalog)
  }

  return (
    <section className={styles.intro} aria-labelledby="intro-title">
      <Container className={styles.inner}>
        <div className={styles.content}>
          <h1 id="intro-title" className={styles.title}>
            {t('home.title')}
          </h1>
          <p className={styles.lead}>{t('home.lead')}</p>
          <SearchForm
            submitLabel={t('home.searchButton')}
            onSearch={handleSearch}
            className={styles.search}
          />

          {categories && categories.length > 0 && (
            <nav className={styles.topics} aria-labelledby="intro-topics">
              <h2 id="intro-topics" className={styles.topicsTitle}>
                {t('home.topicsTitle')}
              </h2>
              <ul>
                {categories.slice(0, TOPICS_LIMIT).map((category) => (
                  <li key={category.id}>
                    <Link to={`${routes.catalog}?category=${category.slug}`}>
                      {categoryName(category)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>

        <div className={styles.aside}>
          {recommendations.isPending ? (
            <Skeleton className={styles.featuredSkeleton} height="auto" />
          ) : featured ? (
            <Featured material={featured} />
          ) : (
            <Medallion className={styles.medallion} />
          )}
        </div>
      </Container>
    </section>
  )
}

function Featured({ material }: { material: PublicMaterial }) {
  const { t } = useTranslation()
  const language = useUiLanguage()
  const text = getMaterialText(material, language)
  const country = useCountryById(material.countryId)
  const countryName = useCountryName()
  const meta = [
    t(`materialTypes.${material.materialTypeCode}`),
    country && countryName(country),
    material.yearOrPeriod,
  ].filter(Boolean)

  return (
    <article className={styles.featured} aria-labelledby="featured-title">
      <p className={styles.featuredLabel}>{t('home.featured')}</p>
      <MaterialCover material={material} size="lg" className={styles.featuredCover} />
      <div className={styles.featuredText}>
        <p className={styles.featuredMeta}>{meta.join(' · ')}</p>
        <h2 id="featured-title" className={styles.featuredTitle}>
          <Link to={routes.material(material.slug)} className={styles.featuredLink}>
            {text.title}
          </Link>
        </h2>
        {text.authorName && <p className={styles.featuredAuthor}>{text.authorName}</p>}
      </div>
    </article>
  )
}
