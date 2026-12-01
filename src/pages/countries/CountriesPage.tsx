import { useTranslation } from 'react-i18next'
import { CountriesSection } from '@/features/countries/components/CountriesSection'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'

export default function CountriesPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('nav.countries'))
  return <CountriesSection asPage />
}
