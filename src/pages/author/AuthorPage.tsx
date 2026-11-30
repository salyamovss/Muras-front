import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { MaterialBrowser } from '@/features/materials/components/MaterialBrowser/MaterialBrowser'
import { routes } from '@/shared/config/routes'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { Container } from '@/shared/ui'
import styles from './AuthorPage.module.css'

// Authors are free text on the material, so the page is a search by name
export default function AuthorPage() {
  const { t } = useTranslation()
  const { name = '' } = useParams()
  useDocumentTitle(name)

  return (
    <>
      <header className={styles.header}>
        <Container>
          <nav aria-label={t('material.breadcrumbs')} className={styles.breadcrumbs}>
            <Link to={routes.catalog}>{t('nav.catalog')}</Link>
            <span aria-hidden="true">/</span>
            <Link to={routes.authors}>{t('nav.authors')}</Link>
          </nav>
          <h1 className={styles.title}>{name}</h1>
          <p className={styles.lead}>{t('author.lead')}</p>
        </Container>
      </header>

      <Container className={styles.body}>
        <MaterialBrowser key={name} fixed={{ search: name }} />
      </Container>
    </>
  )
}
