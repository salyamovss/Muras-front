import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useCountryById, useCountryName } from '@/features/countries/queries'
import { routes } from '@/shared/config/routes'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { getMaterialText } from '../../lib/getMaterialText'
import type { PublicMaterial } from '../../types'
import { MaterialCover } from '../MaterialCover/MaterialCover'
import styles from './MaterialCard.module.css'

interface MaterialCardProps {
  material: PublicMaterial
}

export function MaterialCard({ material }: MaterialCardProps) {
  const { t } = useTranslation()
  const language = useUiLanguage()
  const text = getMaterialText(material, language)
  const country = useCountryById(material.countryId)
  const countryName = useCountryName()

  return (
    <article className={styles.card}>
      <MaterialCover material={material} />
      <div className={styles.body}>
        {country && <p className={styles.country}>{countryName(country)}</p>}
        <h3 className={styles.title}>
          <Link to={routes.material(material.slug)} className={styles.link}>
            {text.title}
          </Link>
        </h3>
        <p className={styles.author}>{text.authorName ?? t('materials.noAuthor')}</p>
      </div>
    </article>
  )
}
