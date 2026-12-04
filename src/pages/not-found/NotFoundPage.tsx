import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { routes } from '@/shared/config/routes'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { ButtonLink, Container, Ornament, SearchForm } from '@/shared/ui'
import styles from './NotFoundPage.module.css'

export default function NotFoundPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  useDocumentTitle(t('errors.notFoundTitle'))

  return (
    <Container className={styles.page}>
      <p className={styles.code} aria-hidden="true">
        404
      </p>
      <div className={styles.body}>
        <h1 className={styles.title}>{t('errors.notFoundTitle')}</h1>
        <p className={styles.text}>{t('errors.notFoundText')}</p>
        <SearchForm
          className={styles.search}
          onSearch={(q) =>
            void navigate(q ? `${routes.catalog}?q=${encodeURIComponent(q)}` : routes.catalog)
          }
        />
        <div className={styles.actions}>
          <ButtonLink to={routes.home} variant="secondary">
            {t('errors.toHome')}
          </ButtonLink>
          <ButtonLink to={routes.catalog} variant="link">
            {t('nav.catalog')}
          </ButtonLink>
        </div>
      </div>
      <Ornament className={styles.band} />
    </Container>
  )
}
