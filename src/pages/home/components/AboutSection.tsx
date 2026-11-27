import { useTranslation } from 'react-i18next'
import { routes } from '@/shared/config/routes'
import { ButtonLink, Container, Medallion, SectionHeader } from '@/shared/ui'
import styles from './AboutSection.module.css'

export function AboutSection() {
  const { t } = useTranslation()

  return (
    <section className={styles.section} aria-labelledby="about-title">
      <Container className={styles.inner}>
        <div>
          <SectionHeader
            id="about-title"
            tone="dark"
            eyebrow={t('home.aboutEyebrow')}
            title={t('home.aboutTitle')}
          />
          <p className={styles.text}>{t('home.aboutText')}</p>
          <div className={styles.actions}>
            <ButtonLink to={routes.about}>{t('home.aboutLink')}</ButtonLink>
            <ButtonLink to={routes.contacts} variant="secondary" className={styles.secondary}>
              {t('home.contactUs')}
            </ButtonLink>
          </div>
        </div>

        <figure className={styles.card}>
          <Medallion className={styles.medallion} />
          <figcaption className={styles.caption}>{t('home.aboutCaption')}</figcaption>
        </figure>
      </Container>
    </section>
  )
}
