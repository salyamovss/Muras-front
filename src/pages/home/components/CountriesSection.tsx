import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import {
  countrySlug,
  useCountries,
  useCountryMaterialCounts,
  useCountryName,
} from '@/features/countries/queries'
import { routes } from '@/shared/config/routes'
import { Container, Ornament, SectionHeader, Skeleton } from '@/shared/ui'
import styles from './CountriesSection.module.css'

const TONES = ['ink', 'moss', 'clay', 'sand', 'dusk'] as const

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
          align="center"
          id="countries-title"
          eyebrow={t('home.countriesEyebrow')}
          title={t('home.countriesTitle')}
          lead={t('home.countriesLead')}
        />
        <ul className={styles.list}>
          {countries
            ? countries.map((country, index) => {
                const count = counts[country.id]
                const name = countryName(country)
                return (
                  <li key={country.id}>
                    <Link to={routes.country(countrySlug(country))} className={styles.item}>
                      <span className={styles.cover} data-tone={TONES[index % TONES.length]}>
                        <Ornament className={styles.pattern} />
                        <span className={styles.initial}>{name.charAt(0)}</span>
                      </span>
                      <span className={styles.body}>
                        <span className={styles.name}>{name}</span>
                        <span className={styles.count}>
                          {count === undefined ? (
                            <Skeleton width="6em" />
                          ) : (
                            t('materials.count', { count })
                          )}
                        </span>
                      </span>
                    </Link>
                  </li>
                )
              })
            : Array.from({ length: 5 }, (_, index) => (
                <li key={index}>
                  <Skeleton height="220px" />
                </li>
              ))}
        </ul>
      </Container>
    </section>
  )
}
