import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useCountryById, useCountryName } from '@/features/countries/queries'
import { routes } from '@/shared/config/routes'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { cx } from '@/shared/lib/cx'
import { getMaterialText } from '../../lib/getMaterialText'
import type { PublicMaterial } from '../../types'
import { MaterialCover } from '../MaterialCover/MaterialCover'
import styles from './MaterialCard.module.css'
import { SearchMatchInfo } from './SearchMatchInfo'

interface MaterialCardProps {
  material: PublicMaterial
  search?: string
  variant?: 'tile' | 'row'
}

export function MaterialCard({ material, search, variant = 'tile' }: MaterialCardProps) {
  const { t } = useTranslation()
  const language = useUiLanguage()
  const text = getMaterialText(material, language)
  const country = useCountryById(material.countryId)
  const countryName = useCountryName()
  const type = material.materialTypeCode

  const meta = [country && countryName(country), material.yearOrPeriod].filter(Boolean)

  return (
    <article className={cx(styles.card, variant === 'row' && styles.row)}>
      <MaterialCover material={material} className={styles.cover} />
      <div className={styles.body}>
        <p className={styles.type}>{t(`materialTypes.${type}`)}</p>
        <h3 className={styles.title}>
          <Link to={routes.material(material.slug)} className={styles.link}>
            {text.title}
          </Link>
        </h3>
        <p className={styles.author}>{text.authorName ?? t('materials.noAuthor')}</p>
        {search && (
          <SearchMatchInfo
            material={material}
            search={search}
            keywords={text.keywords}
            placeOfOrigin={text.placeOfOrigin}
            source={text.source}
            rightsHolder={text.rightsHolder}
          />
        )}
        {meta.length > 0 && <p className={styles.meta}>{meta.join(' · ')}</p>}
      </div>
    </article>
  )
}
