import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { routes } from '@/shared/config/routes'
import styles from './Logo.module.css'

export function Logo() {
  const { t } = useTranslation()

  return (
    <Link to={routes.home} className={styles.logo}>
      <span className={styles.name}>Мурас</span>
      <span className={styles.tagline}>{t('nav.tagline')}</span>
    </Link>
  )
}
