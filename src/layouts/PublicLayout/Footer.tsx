import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { ContactValue } from '@/pages/info/ContactValue'
import { contacts } from '@/pages/info/content'
import { routes } from '@/shared/config/routes'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { Container, Ornament } from '@/shared/ui'
import { Logo } from './Logo'
import styles from './Footer.module.css'

const YEAR = new Date().getFullYear()

export function Footer() {
  const { t } = useTranslation()
  const language = useUiLanguage()

  return (
    <footer className={styles.footer}>
      <Ornament className={styles.band} />
      <Container>
        <div className={styles.top}>
          <div className={styles.brand}>
            <Logo tone="dark" />
            <p>{t('footer.about')}</p>
          </div>

          <nav className={styles.column} aria-labelledby="footer-archive">
            <h2 id="footer-archive">{t('footer.archive')}</h2>
            <ul>
              <li>
                <Link to={routes.catalog}>{t('nav.catalog')}</Link>
              </li>
              <li>
                <Link to={routes.authors}>{t('nav.authors')}</Link>
              </li>
              <li>
                <Link to={routes.countries}>{t('nav.countries')}</Link>
              </li>
            </ul>
          </nav>

          <nav className={styles.column} aria-labelledby="footer-project">
            <h2 id="footer-project">{t('footer.help')}</h2>
            <ul>
              <li>
                <Link to={routes.about}>{t('nav.about')}</Link>
              </li>
              <li>
                <Link to={routes.contacts}>{t('nav.contacts')}</Link>
              </li>
              <li>
                <Link to={routes.support}>{t('nav.support')}</Link>
              </li>
              <li>
                <Link to={routes.terms}>{t('nav.terms')}</Link>
              </li>
            </ul>
          </nav>

          <div className={styles.column}>
            <h2>{t('footer.contacts')}</h2>
            <dl className={styles.contacts}>
              {contacts.map((item) => (
                <div key={item.label.en}>
                  <dt>{item.label[language]}</dt>
                  <dd>
                    <ContactValue item={item} />
                  </dd>
                </div>
              ))}
            </dl>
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
