import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { routes } from '@/shared/config/routes'
import { Container, Ornament, SectionHeader, Skeleton } from '@/shared/ui'
import { countryCoverUrl } from '../api'
import { countrySlug, useCountries, useCountryMaterialCounts, useCountryName } from '../queries'
import styles from './CountriesSection.module.css'

const TONES = ['ink', 'moss', 'clay', 'sand', 'dusk'] as const

// On the home page it is one of the sections, on /countries it is the whole page
export function CountriesSection({ asPage = false }: { asPage?: boolean }) {
  const { t } = useTranslation()
  const { data: countries } = useCountries()
  const counts = useCountryMaterialCounts(countries)
  const countryName = useCountryName()
  const [brokenCovers, setBrokenCovers] = useState<string[]>([])

  if (countries?.length === 0) return null

  return (
    <section className={styles.section} aria-labelledby="countries-title">
      <Container>
        <SectionHeader
          as={asPage ? 'h1' : 'h2'}
          align="center"
          id="countries-title"
          title={t(asPage ? 'countryPage.title' : 'home.countriesTitle')}
        />
        <ul className={styles.list} data-reveal="stagger">
          {countries
            ? countries.map((country, index) => {
                const count = counts[country.id]
                const name = countryName(country)
                const cover =
                  country.coverVersion && !brokenCovers.includes(country.id)
                    ? countryCoverUrl(country.id, country.coverVersion)
                    : null
                return (
                  <li key={country.id}>
                    <Link to={routes.country(countrySlug(country))} className={styles.item}>
                      <span className={styles.cover} data-tone={TONES[index % TONES.length]}>
                        {cover ? (
                          <img
                            className={styles.photo}
                            src={cover}
                            alt=""
                            onError={() => setBrokenCovers((ids) => [...ids, country.id])}
                          />
                        ) : (
                          <>
                            <Ornament className={styles.pattern} />
                            <span className={styles.initial}>{name.charAt(0)}</span>
                          </>
                        )}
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
