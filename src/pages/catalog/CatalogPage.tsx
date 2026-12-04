import { useTranslation } from 'react-i18next'
import { useCatalogParams } from '@/features/materials/catalog/useCatalogParams'
import { MaterialBrowser } from '@/features/materials/components/MaterialBrowser/MaterialBrowser'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { Container, PageHeader, SearchForm } from '@/shared/ui'
import styles from './CatalogPage.module.css'

export default function CatalogPage() {
  const { t } = useTranslation()
  const { params, update } = useCatalogParams()
  useDocumentTitle(t('catalog.title'))

  return (
    <>
      <PageHeader title={t('catalog.title')}>
        <SearchForm
          key={params.q}
          defaultValue={params.q}
          onSearch={(q) => update({ q })}
          className={styles.search}
        />
      </PageHeader>
      <Container className={styles.body}>
        <MaterialBrowser />
      </Container>
    </>
  )
}
