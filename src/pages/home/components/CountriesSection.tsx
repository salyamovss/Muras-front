import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import {
  countrySlug,
  useCountries,
  useCountryMaterialCounts,
  useCountryName,
} from '@/features/countries/queries'
import { routes } from '@/shared/config/routes'
import { Container, SectionHeader, Skeleton } from '@/shared/ui'
import styles from './CountriesSection.module.css'

export function CountriesSection() {
  const { t } = useTranslation()
  const { data: countries } = useCountries()
  const counts = useCountryMaterialCounts(countries)
  const countryName = useCountryName()

  if (countries?.length === 0) return null

  return (
    <section className={styles.section} aria-labelledby="countries-title">
      <Container>
        <SectionHeader
          id="countries-title"
          title={t('home.countriesTitle')}
          lead={t('home.countriesLead')}
        />
        <ul className={styles.list}>
          {countries
            ? countries.map((country) => {
                const count = counts[country.id]
                return (
                  <li key={country.id}>
                    <Link to={routes.country(countrySlug(country))} className={styles.item}>
                      <span className={styles.name}>{countryName(country)}</span>
                      <span className={styles.count}>
                        {count === undefined ? (
                          <Skeleton width="6em" />
                        ) : (
                          t('materials.count', { count })
                        )}
                      </span>
                    </Link>
                  </li>
                )
              })
            : Array.from({ length: 5 }, (_, index) => (
                <li key={index} className={styles.item}>
                  <Skeleton width="70%" height="1.4em" />
                  <Skeleton width="6em" />
                </li>
              ))}
        </ul>
      </Container>
    </section>
  )
}
