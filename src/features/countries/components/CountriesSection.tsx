import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { routes } from '@/shared/config/routes'
import { cx } from '@/shared/lib/cx'
import {
  ButtonLink,
  Container,
  CoverImage,
  Icon,
  Ornament,
  SectionHeader,
  Skeleton,
} from '@/shared/ui'
import { countryCoverUrl } from '../api'
import { countrySlug, useCountries, useCountryMaterialCounts, useCountryName } from '../queries'
import type { Country } from '../types'
import styles from './CountriesSection.module.css'

// On the home page it is one of the sections, on /countries it is the whole page
export function CountriesSection({ asPage = false }: { asPage?: boolean }) {
  const { t } = useTranslation()
  const { data: countries } = useCountries()
  const counts = useCountryMaterialCounts(countries)
  const countryName = useCountryName()

  if (countries?.length === 0) return null

  return (
    <section
      className={cx(styles.section, asPage && styles.page)}
      aria-labelledby="countries-title"
    >
      <Container>
        <SectionHeader
          as={asPage ? 'h1' : 'h2'}
          id="countries-title"
          title={t(asPage ? 'countryPage.title' : 'home.countriesTitle')}
          action={
            !asPage && (
              <ButtonLink to={routes.countries} variant="link">
                {t('home.allCountries')}
              </ButtonLink>
            )
          }
        />
        <ul className={styles.list}>
          {countries
            ? countries.map((country) => {
                const count = counts[country.id]
                return (
                  <li key={country.id}>
                    <Link to={routes.country(countrySlug(country))} className={styles.item}>
                      <span className={styles.cover}>
                        <CountryPicture country={country} className={styles.image} />
                      </span>
                      <span className={styles.body}>
                        <span className={styles.name}>{countryName(country)}</span>
                        <span className={styles.count}>
                          {count === undefined ? (
                            <Skeleton width="6em" />
                          ) : (
                            t('materials.count', { count })
                          )}
                        </span>
                        {asPage && (
                          <span className={styles.open}>
                            {t('home.themesOpen')}
                            <Icon name="chevronRight" size={16} />
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                )
              })
            : Array.from({ length: 5 }, (_, index) => (
                <li key={index}>
                  <Skeleton className={styles.cover} height="auto" />
                </li>
              ))}
        </ul>
      </Container>
    </section>
  )
}

// The country photo, or its ISO code on an ornament when there is no photo yet
export function CountryPicture({ country, className }: { country: Country; className?: string }) {
  return (
    <CoverImage
      src={country.coverVersion ? countryCoverUrl(country.id, country.coverVersion) : null}
      className={className}
      fallback={
        <span className={styles.placeholder} aria-hidden="true">
          <span className={styles.code}>{country.code}</span>
          <Ornament className={styles.pattern} />
        </span>
      }
    />
  )
}
