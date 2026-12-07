import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams, useSearchParams } from 'react-router'
import { useCategories, useCategoryName } from '@/features/categories/queries'
import { countryCoverUrl } from '@/features/countries/api'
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
import { ButtonLink, Container, ErrorState, Ornament, SectionHeader, Skeleton } from '@/shared/ui'
import styles from './CountryPage.module.css'

export default function CountryPage() {
  const { slug } = useParams()
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const { data: countries, isPending, isError, refetch, error } = useCountries()
  const counts = useCountryMaterialCounts(countries)
  const countryName = useCountryName()
  const { data: categories } = useCategories()
  const categoryName = useCategoryName()
  const [brokenCover, setBrokenCover] = useState<string | null>(null)

  const country = countries?.find((c) => countrySlug(c) === slug)
  useDocumentTitle(country ? countryName(country) : t('nav.countries'))

  if (isError) {
    return (
      <Container className={styles.state}>
        <ErrorState error={error} onRetry={() => void refetch()} />
      </Container>
    )
  }

  if (!isPending && !country) {
    return (
      <Container narrow className={styles.state}>
        <h1>{t('countryPage.notFoundTitle')}</h1>
        <ButtonLink to={routes.home}>{t('errors.toHome')}</ButtonLink>
      </Container>
    )
  }

  const count = country ? counts[country.id] : undefined
  const activeCategory = params.get('category')
  const cover =
    country?.coverVersion && brokenCover !== country.id
      ? countryCoverUrl(country.id, country.coverVersion)
      : null

  return (
    <div className={styles.page}>
      <Container>
        <SectionHeader as="h1" title={t('countryPage.title')} />

        {countries && (
          <nav className={styles.switcher} aria-label={t('countryPage.switch')}>
            {countries.map((c) => {
              const current = c.id === country?.id
              return (
                <Link
                  key={c.id}
                  to={routes.country(countrySlug(c))}
                  className={cx(styles.switchLink, current && styles.current)}
                  aria-current={current ? 'page' : undefined}
                >
                  <span>{countryName(c)}</span>
                  <span className={styles.switchCount}>{counts[c.id]}</span>
                </Link>
              )
            })}
          </nav>
        )}

        <section
          className={cx(styles.hero, cover && styles.withPhoto)}
          aria-labelledby="country-title"
        >
          {cover ? (
            <img
              key={cover}
              className={styles.photo}
              src={cover}
              alt=""
              onError={() => setBrokenCover(country?.id ?? null)}
            />
          ) : (
            <Ornament className={styles.pattern} />
          )}
          <div className={styles.heroContent}>
            {country ? (
              <h2 id="country-title" className={styles.title}>
                {countryName(country)}
              </h2>
            ) : (
              <Skeleton width="40%" height="3rem" />
            )}
            <p className={styles.count}>{count !== undefined && t('materials.count', { count })}</p>
          </div>
        </section>

        {categories && categories.length > 0 && (
          <section className={styles.topics} aria-labelledby="country-topics">
            <h2 id="country-topics" className={styles.subtitle}>
              {t('countryPage.topics')}
            </h2>
            <ul className={styles.chips}>
              {categories.map((category) => {
                const active = activeCategory === category.slug
                return (
                  <li key={category.id}>
                    <Link
                      to={active ? '?' : `?category=${category.slug}`}
                      className={cx(styles.chip, active && styles.chipActive)}
                      aria-current={active ? 'true' : undefined}
                    >
                      {categoryName(category)}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        <section className={styles.materials} aria-labelledby="country-materials">
          <h2 id="country-materials" className={styles.subtitle}>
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
