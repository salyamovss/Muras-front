import { Link } from 'react-router'
import { routes } from '@/shared/config/routes'
import styles from './Logo.module.css'

export function Logo() {
  return (
    <Link to={routes.home} className={styles.logo}>
      Мурас
    </Link>
  )
}
