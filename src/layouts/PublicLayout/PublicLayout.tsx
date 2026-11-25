import { Outlet, ScrollRestoration } from 'react-router'
import { Footer } from './Footer'
import { Header } from './Header'
import styles from './PublicLayout.module.css'

export function PublicLayout() {
  return (
    <div className={styles.page}>
      <Header />
      <main id="content" className={styles.main}>
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  )
}
