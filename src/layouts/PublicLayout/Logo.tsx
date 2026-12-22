import { Link } from 'react-router'
import { routes } from '@/shared/config/routes'
import { BRAND_NAME, BrandMark } from '@/shared/ui'
import styles from './Logo.module.css'

export function Logo() {
  return (
    <Link to={routes.home} className={styles.logo} aria-label={BRAND_NAME}>
      <BrandMark />
    </Link>
  )
}
