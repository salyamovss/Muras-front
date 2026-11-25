import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { routes } from '@/shared/config/routes'
import { Container, Ornament } from '@/shared/ui'
import { Logo } from './Logo'
import styles from './Footer.module.css'

const YEAR = new Date().getFullYear()

export function Footer() {
  const { t } = useTranslation()

  return (
    <footer className={styles.footer}>
      <Ornament className={styles.ornament} />
      <Container>
        <div className={styles.top}>
          <div className={styles.brand}>
            <Logo />
            <p>{t('footer.about')}</p>
          </div>

          <nav className={styles.column} aria-label={t('footer.archive')}>
            <h2>{t('footer.archive')}</h2>
            <Link to={routes.catalog}>{t('nav.catalog')}</Link>
            <Link to={routes.countries}>{t('nav.countries')}</Link>
          </nav>

          <nav className={styles.column} aria-label={t('footer.help')}>
            <h2>{t('footer.help')}</h2>
            <Link to={routes.about}>{t('nav.about')}</Link>
            <Link to={routes.contacts}>{t('nav.contacts')}</Link>
            <Link to={routes.support}>{t('nav.support')}</Link>
            <Link to={routes.terms}>{t('nav.terms')}</Link>
          </nav>
        </div>

        <div className={styles.bottom}>
          <p>{t('footer.rights')}</p>
          <p>© {YEAR} Мурас</p>
        </div>
      </Container>
    </footer>
  )
}
