import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useCategories, useCategoryName } from '@/features/categories/queries'
import { countrySlug, useCountryById, useCountryName } from '@/features/countries/queries'
import { useOriginalLanguageName } from '@/features/languages/queries'
import { getMaterialText } from '@/features/materials/lib/getMaterialText'
import type { PublicMaterial } from '@/features/materials/types'
import { mapLink } from '@/features/places/geocode'
import { routes } from '@/shared/config/routes'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { formatDate } from '@/shared/lib/format'
import { LinkedText } from './LinkedText'
import styles from './MaterialDetails.module.css'

interface MaterialDetailsProps {
  material: PublicMaterial
  placeOfOrigin: string | null
  keywords: string | null
  group: 'main' | 'extra'
}

export function MaterialDetails({
  material,
  placeOfOrigin,
  keywords,
  group,
}: MaterialDetailsProps) {
  const { t } = useTranslation()
  const language = useUiLanguage()
  const country = useCountryById(material.countryId)
  const countryName = useCountryName()
  const { data: categories } = useCategories()
  const categoryName = useCategoryName()
  const originalLanguage = useOriginalLanguageName(material.originalLanguageCode)

  const text = getMaterialText(material, language)
  const materialCategories = categories?.filter((c) => material.categoryIds.includes(c.id)) ?? []

  const main: [string, ReactNode][] = [
    [
      t('material.country'),
      country && <Link to={routes.country(countrySlug(country))}>{countryName(country)}</Link>,
    ],
    [
      t('material.place'),
      placeOfOrigin && material.placeLatitude != null && material.placeLongitude != null ? (
        <a
          href={mapLink({ lat: material.placeLatitude, lng: material.placeLongitude })}
          target="_blank"
          rel="noopener"
        >
          {placeOfOrigin}
        </a>
      ) : (
        placeOfOrigin
      ),
    ],
    [t('material.originalLanguage'), originalLanguage],
    [
      t('material.topics'),
      materialCategories.length > 0 && (
        <span className={styles.list}>
          {materialCategories.map((category) => (
            <Link key={category.id} to={`${routes.catalog}?category=${category.slug}`}>
              {categoryName(category)}
            </Link>
          ))}
        </span>
      ),
    ],
    [t('material.period'), material.yearOrPeriod],
    [t('material.format'), t(`materialTypes.${material.materialTypeCode}`)],
  ]

  const extra: [string, ReactNode][] = [
    [t('material.keywords'), keywords],
    [t('material.source'), text.source && <LinkedText text={text.source} />],
    [t('material.rightsHolder'), text.rightsHolder && <LinkedText text={text.rightsHolder} />],
    [
      t('material.access'),
      material.accessType === 'OPEN_ACCESS'
        ? t('material.openAccess')
        : t('material.readOnlyAccess'),
    ],
    [t('material.published'), formatDate(material.publishedAt, language)],
  ]

  const rows = group === 'main' ? main : extra

  return (
    <dl className={styles.details} data-group={group}>
      {rows
        .filter(([, value]) => Boolean(value))
        .map(([label, value]) => (
          <div key={label} className={styles.row}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
    </dl>
  )
}
