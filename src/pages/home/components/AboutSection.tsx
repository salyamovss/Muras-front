import { useTranslation } from 'react-i18next'
import { routes } from '@/shared/config/routes'
import { ButtonLink, Container, Medallion } from '@/shared/ui'
import styles from './AboutSection.module.css'

export function AboutSection() {
  const { t } = useTranslation()

  return (
    <section className={styles.section} aria-labelledby="about-title">
      <Container>
        <div className={styles.inner}>
          <Medallion className={styles.medallion} />
          <div className={styles.text}>
            <h2 id="about-title" className={styles.title}>
              {t('home.aboutTitle')}
            </h2>
            <p className={styles.body}>{t('home.aboutText')}</p>
            <div className={styles.actions}>
              <ButtonLink to={routes.about} variant="secondary">
                {t('home.aboutLink')}
              </ButtonLink>
              <ButtonLink to={routes.contacts} variant="link">
                {t('home.contactUs')}
              </ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
