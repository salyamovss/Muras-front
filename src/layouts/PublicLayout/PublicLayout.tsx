import { Outlet, ScrollRestoration } from 'react-router'
import { cx } from '@/shared/lib/cx'
import { Footer } from './Footer'
import { Header } from './Header'
import styles from './PublicLayout.module.css'

export function PublicLayout() {
  return (
    <div className={cx('site', styles.page)}>
      <Header />
      <main id="content" className={styles.main} tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  )
}
