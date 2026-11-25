import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { COUNTRIES } from '@/features/countries/countries'
import { useCountryMaterialCounts } from '@/features/countries/queries'
import { routes } from '@/shared/config/routes'
import { Container, SectionHeader, Skeleton } from '@/shared/ui'
import styles from './CountriesSection.module.css'

export function CountriesSection() {
  const { t } = useTranslation()
  const counts = useCountryMaterialCounts()

  return (
    <section className={styles.section} aria-labelledby="countries-title">
      <Container>
        <SectionHeader
          id="countries-title"
          title={t('home.countriesTitle')}
          lead={t('home.countriesLead')}
        />
        <ul className={styles.list}>
          {COUNTRIES.map((country) => {
            const count = counts[country.code]
            return (
              <li key={country.code}>
                <Link to={routes.country(country.slug)} className={styles.item}>
                  <span className={styles.name}>{t(`countries.${country.code}`)}</span>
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
          })}
        </ul>
      </Container>
    </section>
  )
}
