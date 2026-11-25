import { useTranslation } from 'react-i18next'
import { Link, Navigate, useParams } from 'react-router'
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
import { ButtonLink, Container, ErrorState, Ornament, Skeleton } from '@/shared/ui'
import styles from './CountryPage.module.css'

export default function CountryPage() {
  const { slug } = useParams()
  const { t } = useTranslation()
  const { data: countries, isPending, isError, refetch } = useCountries()
  const counts = useCountryMaterialCounts(countries)
  const countryName = useCountryName()

  const country = countries?.find((c) => countrySlug(c) === slug)
  useDocumentTitle(country ? countryName(country) : t('nav.countries'))

  if (isError) {
    return (
      <Container className={styles.state}>
        <ErrorState onRetry={() => void refetch()} />
      </Container>
    )
  }

  if (!slug && countries) {
    const fallback = countries.find((c) => c.defaultCountry) ?? countries[0]
    return fallback ? <Navigate to={routes.country(countrySlug(fallback))} replace /> : null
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

  return (
    <>
      <header className={styles.header}>
        <Container className={styles.headerInner}>
          {country ? (
            <h1 className={styles.title}>{countryName(country)}</h1>
          ) : (
            <Skeleton width="40%" height="3.5rem" />
          )}
          <p className={styles.lead}>{t('countryPage.lead')}</p>
          <p className={styles.count}>{count !== undefined && t('materials.count', { count })}</p>

          {countries && (
            <nav className={styles.switcher} aria-label={t('countryPage.switch')}>
              {countries.map((c) => (
                <Link
                  key={c.id}
                  to={routes.country(countrySlug(c))}
                  className={cx(styles.switchLink, c.id === country?.id && styles.current)}
                  aria-current={c.id === country?.id ? 'page' : undefined}
                >
                  {countryName(c)}
                </Link>
              ))}
            </nav>
          )}
        </Container>
        <Ornament />
      </header>

      <Container className={styles.body}>
        {country && (
          <MaterialBrowser key={country.id} fixed={{ countryId: country.id }} hideCountryFilter />
        )}
      </Container>
    </>
  )
}
