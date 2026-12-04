import { useTranslation } from 'react-i18next'
import { Link, useParams, useSearchParams } from 'react-router'
import { useCategories, useCategoryName } from '@/features/categories/queries'
import { CountryPicture } from '@/features/countries/components/CountriesSection'
import {
  countrySlug,
  useCountries,
  useCountryMaterialCounts,
  useCountryName,
} from '@/features/countries/queries'
import { MaterialBrowser } from '@/features/materials/components/MaterialBrowser/MaterialBrowser'
import { routes } from '@/shared/config/routes'
import { cx } from '@/shared/lib/cx'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { Breadcrumbs, ButtonLink, Container, ErrorState, Skeleton } from '@/shared/ui'
import styles from './CountryPage.module.css'

export default function CountryPage() {
  const { slug } = useParams()
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const { data: countries, isPending, isError, refetch } = useCountries()
  const counts = useCountryMaterialCounts(countries)
  const countryName = useCountryName()
  const { data: categories } = useCategories()
  const categoryName = useCategoryName()

  const country = countries?.find((c) => countrySlug(c) === slug)
  useDocumentTitle(country ? countryName(country) : t('nav.countries'))

  if (isError) {
    return (
      <Container className={styles.state}>
        <ErrorState onRetry={() => void refetch()} />
      </Container>
    )
  }

  if (!isPending && !country) {
    return (
      <Container narrow className={styles.state}>
        <h1>{t('countryPage.notFoundTitle')}</h1>
        <ButtonLink to={routes.countries}>{t('home.allCountries')}</ButtonLink>
      </Container>
    )
  }

  const count = country ? counts[country.id] : undefined
  const activeCategory = params.get('category')

  return (
    <div className={styles.page}>
      <Container>
        <section className={styles.hero} aria-labelledby="country-title">
          <div className={styles.heroText}>
            <Breadcrumbs
              label={t('material.breadcrumbs')}
              items={[{ to: routes.countries, label: t('nav.countries') }]}
            />
            {country ? (
              <h1 id="country-title" className={styles.title}>
                {countryName(country)}
              </h1>
            ) : (
              <Skeleton width="60%" height="3rem" />
            )}
            <p className={styles.count}>{count !== undefined && t('materials.count', { count })}</p>

            {countries && (
              <nav className={styles.switcher} aria-label={t('countryPage.switch')}>
                <h2 className={styles.switcherTitle}>{t('nav.countries')}</h2>
                <ul>
                  {countries.map((c) => {
                    const current = c.id === country?.id
                    return (
                      <li key={c.id}>
                        <Link
                          to={routes.country(countrySlug(c))}
                          className={cx(styles.switchLink, current && styles.current)}
                          aria-current={current ? 'page' : undefined}
                        >
                          {countryName(c)}
                          {counts[c.id] !== undefined && (
                            <span className={styles.switchCount}>{counts[c.id]}</span>
                          )}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </nav>
            )}
          </div>

          <div className={styles.photo}>
            {country ? (
              <CountryPicture country={country} className={styles.image} />
            ) : (
              <Skeleton height="100%" />
            )}
          </div>
        </section>

        {categories && categories.length > 0 && (
          <nav className={styles.topics} aria-labelledby="country-topics">
            <h2 id="country-topics" className={styles.topicsTitle}>
              {t('countryPage.topics')}
            </h2>
            <ul>
              {categories.map((category) => {
                const active = activeCategory === category.slug
                return (
                  <li key={category.id}>
                    <Link
                      to={active ? '?' : `?category=${category.slug}`}
                      className={cx(styles.topic, active && styles.topicActive)}
                      aria-current={active ? 'true' : undefined}
                    >
                      {categoryName(category)}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        )}

        <section className={styles.materials} aria-labelledby="country-materials">
          <h2 id="country-materials" className="visually-hidden">
            {t('countryPage.materials')}
          </h2>
          {country && (
            <MaterialBrowser
              key={country.id}
              fixed={{ countryId: [country.id] }}
              hideCountryFilter
            />
          )}
        </section>
      </Container>
    </div>
  )
}
