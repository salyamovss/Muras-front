import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { contacts } from '@/pages/info/content'
import { routes } from '@/shared/config/routes'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { Container } from '@/shared/ui'
import { Logo } from './Logo'
import styles from './Footer.module.css'

const YEAR = new Date().getFullYear()

export function Footer() {
  const { t } = useTranslation()
  const language = useUiLanguage()

  return (
    <footer className={styles.footer}>
      <Container>
        <div className={styles.top}>
          <div className={styles.brand}>
            <Logo />
            <p>{t('footer.about')}</p>
          </div>

          <nav className={styles.column} aria-label={t('footer.resources')}>
            <h2>{t('footer.resources')}</h2>
            <Link to={routes.catalog}>{t('nav.catalog')}</Link>
            <Link to={routes.authors}>{t('nav.authors')}</Link>
            <Link to={routes.countries}>{t('nav.countries')}</Link>
          </nav>

          <nav className={styles.column} aria-label={t('footer.information')}>
            <h2>{t('footer.information')}</h2>
            <Link to={routes.about}>{t('nav.about')}</Link>
            <Link to={routes.terms}>{t('nav.terms')}</Link>
            <Link to={routes.support}>{t('nav.support')}</Link>
          </nav>

          <div className={styles.column}>
            <h2>{t('footer.contacts')}</h2>
            {contacts.map((item) =>
              item.href ? (
                <a key={item.value} href={item.href} aria-label={item.label[language]}>
                  {item.value}
                </a>
              ) : (
                <span key={item.value}>{item.value}</span>
              ),
            )}
            <Link to={routes.contacts}>{t('nav.contacts')}</Link>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>{t('footer.copyright', { year: YEAR })}</p>
          <p className={styles.rights}>{t('footer.rights')}</p>
        </div>
      </Container>
    </footer>
  )
}
