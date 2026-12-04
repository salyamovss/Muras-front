import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { useCategories, useCategoryName } from '@/features/categories/queries'
import { useCountries } from '@/features/countries/queries'
import { MATERIAL_TYPES } from '@/features/materials/lib/materialTypeIcon'
import { useMaterialTypeCounts } from '@/features/materials/queries'
import { routes } from '@/shared/config/routes'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { Container, Medallion, SearchForm } from '@/shared/ui'
import styles from './Hero.module.css'

const POPULAR_LIMIT = 7

export function Hero() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const language = useUiLanguage()
  const { data: categories } = useCategories()
  const categoryName = useCategoryName()
  const { data: countries } = useCountries()
  const typeCounts = useMaterialTypeCounts()

  const counts = Object.values(typeCounts)
  const total = counts.every((count) => count !== undefined)
    ? counts.reduce((sum, count) => sum + (count ?? 0), 0)
    : undefined

  const stats = [
    { value: total, label: t('home.stats.materials') },
    { value: countries?.length, label: t('home.stats.countries') },
    { value: MATERIAL_TYPES.length, label: t('home.stats.formats') },
  ]

  const handleSearch = (value: string) => {
    void navigate(value ? `${routes.catalog}?q=${encodeURIComponent(value)}` : routes.catalog)
  }

  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <Container className={styles.inner}>
        <div className={styles.content}>
          <h1 id="hero-title" className={styles.title}>
            {t('home.title')}
          </h1>
          <p className={styles.lead}>{t('home.lead')}</p>
          <SearchForm
            tone="dark"
            submitLabel={t('home.searchButton')}
            onSearch={handleSearch}
            className={styles.search}
          />

          {categories && categories.length > 0 && (
            <div className={styles.popular}>
              <p className={styles.popularTitle}>{t('home.popular')}</p>
              <ul className={styles.chips}>
                {categories.slice(0, POPULAR_LIMIT).map((category) => (
                  <li key={category.id}>
                    <Link
                      to={`${routes.catalog}?category=${category.slug}`}
                      className={styles.chip}
                    >
                      {categoryName(category)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <dl className={styles.stats}>
            {stats.map((stat) => (
              <div key={stat.label} className={styles.stat}>
                <dt>{stat.label}</dt>
                <dd>{stat.value === undefined ? '—' : stat.value.toLocaleString(language)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>

      <div className={styles.art} aria-hidden="true">
        <Medallion className={styles.medallion} />
      </div>
    </section>
  )
}
