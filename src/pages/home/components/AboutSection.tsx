import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { routes } from '@/shared/config/routes'
import { Container } from '@/shared/ui'
import styles from './AboutSection.module.css'

export function AboutSection() {
  const { t } = useTranslation()

  return (
    <section className={styles.section} aria-labelledby="about-title">
      <Container>
        <div className={styles.inner}>
          <h2 id="about-title" className={styles.title}>
            {t('home.aboutTitle')}
          </h2>
          <div className={styles.body}>
            <p>{t('home.aboutText')}</p>
            <Link to={routes.about} className={styles.link}>
              {t('home.aboutLink')}
            </Link>
          </div>
        </div>
      </Container>
    </section>
  )
}
