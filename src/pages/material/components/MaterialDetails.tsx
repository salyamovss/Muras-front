import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useCategories, useCategoryName } from '@/features/categories/queries'
import { countrySlug, useCountryById, useCountryName } from '@/features/countries/queries'
import { useOriginalLanguageName } from '@/features/languages/queries'
import type { PublicMaterial } from '@/features/materials/types'
import { routes } from '@/shared/config/routes'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { formatDate } from '@/shared/lib/format'
import styles from './MaterialDetails.module.css'

interface MaterialDetailsProps {
  material: PublicMaterial
  placeOfOrigin: string | null
  keywords: string | null
}

export function MaterialDetails({ material, placeOfOrigin, keywords }: MaterialDetailsProps) {
  const { t } = useTranslation()
  const language = useUiLanguage()
  const country = useCountryById(material.countryId)
  const countryName = useCountryName()
  const { data: categories } = useCategories()
  const categoryName = useCategoryName()
  const originalLanguage = useOriginalLanguageName(material.originalLanguageCode)

  const materialCategories = categories?.filter((c) => material.categoryIds.includes(c.id)) ?? []

  const rows: [string, ReactNode][] = [
    [t('material.format'), t(`materialTypes.${material.materialTypeCode}`)],
    [
      t('material.country'),
      country && <Link to={routes.country(countrySlug(country))}>{countryName(country)}</Link>,
    ],
    [t('material.period'), material.yearOrPeriod],
    [t('material.place'), placeOfOrigin],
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
    [t('material.keywords'), keywords],
    [t('material.originalLanguage'), originalLanguage],
    [t('material.source'), material.source],
    [t('material.rightsHolder'), material.rightsHolder],
    [
      t('material.access'),
      material.accessType === 'OPEN_ACCESS'
        ? t('material.openAccess')
        : t('material.readOnlyAccess'),
    ],
    [t('material.published'), formatDate(material.publishedAt, language)],
  ]

  return (
    <dl className={styles.details}>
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
