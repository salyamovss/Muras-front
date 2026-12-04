import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { MaterialBrowser } from '@/features/materials/components/MaterialBrowser/MaterialBrowser'
import { routes } from '@/shared/config/routes'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { Container, PageHeader } from '@/shared/ui'
import styles from './AuthorPage.module.css'

// Authors are free text on the material, so the page is a search by name
export default function AuthorPage() {
  const { t } = useTranslation()
  const { name = '' } = useParams()
  useDocumentTitle(name)

  return (
    <>
      <PageHeader
        title={name}
        crumbs={[
          { to: routes.catalog, label: t('nav.catalog') },
          { to: routes.authors, label: t('nav.authors') },
        ]}
      />
      <Container className={styles.body}>
        <MaterialBrowser key={name} fixed={{ search: name }} />
      </Container>
    </>
  )
}
