import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { routes } from '@/shared/config/routes'
import { cx } from '@/shared/lib/cx'
import styles from './Logo.module.css'

export function Logo({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const { t } = useTranslation()

  return (
    <Link to={routes.home} className={cx(styles.logo, tone === 'dark' && styles.dark)}>
      <svg className={styles.mark} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <path d="M16 2 30 16 16 30 2 16Z" />
        <path d="M16 23v-6c0-5-6-7-8.5-4-1.8 2.2.2 5 2.4 3.7M16 17c0-5 6-7 8.5-4 1.8 2.2-.2 5-2.4 3.7" />
      </svg>
      <span className={styles.text}>
        <span className={styles.name}>Мурас</span>
        <span className={styles.tagline}>{t('nav.tagline')}</span>
      </span>
    </Link>
  )
}
