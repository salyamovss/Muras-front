import { useTranslation } from 'react-i18next'
import { routes } from '@/shared/config/routes'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { ButtonLink, Container } from '@/shared/ui'
import styles from './NotFoundPage.module.css'

export default function NotFoundPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('errors.notFoundTitle'))

  return (
    <Container narrow className={styles.page}>
      <p className={styles.code}>404</p>
      <h1 className={styles.title}>{t('errors.notFoundTitle')}</h1>
      <p className={styles.text}>{t('errors.notFoundText')}</p>
      <ButtonLink to={routes.home}>{t('errors.toHome')}</ButtonLink>
    </Container>
  )
}
