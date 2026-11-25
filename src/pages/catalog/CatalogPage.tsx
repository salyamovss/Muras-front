import { useTranslation } from 'react-i18next'
import { useCatalogParams } from '@/features/materials/catalog/useCatalogParams'
import { MaterialBrowser } from '@/features/materials/components/MaterialBrowser/MaterialBrowser'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { Container, SearchForm } from '@/shared/ui'
import styles from './CatalogPage.module.css'

export default function CatalogPage() {
  const { t } = useTranslation()
  const { params, update } = useCatalogParams()
  useDocumentTitle(t('catalog.title'))

  return (
    <>
      <header className={styles.header}>
        <Container>
          <h1 className={styles.title}>{t('catalog.title')}</h1>
          <p className={styles.lead}>{t('catalog.lead')}</p>
          <SearchForm
            key={params.q}
            defaultValue={params.q}
            onSearch={(q) => update({ q })}
            className={styles.search}
          />
        </Container>
      </header>
      <Container className={styles.body}>
        <MaterialBrowser />
      </Container>
    </>
  )
}
