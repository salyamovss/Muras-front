import { useTranslation } from 'react-i18next'
import { RequireAuth } from '@/features/auth/components/RequireAuth'
import { routes } from '@/shared/config/routes'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { Panel } from '@/shared/ui'
import { AdminPageHeader } from '../AdminPageHeader'
import { SupportQrForm } from '../messages/SupportSettings'

function SupportPageSettings() {
  const { t } = useTranslation()
  useDocumentTitle(t('admin.supportPage.title'))

  return (
    <>
      <AdminPageHeader
        title={t('admin.supportPage.title')}
        lead={t('admin.supportPage.lead')}
        actions={
          <a href={routes.support} target="_blank" rel="noreferrer">
            {t('admin.supportPage.open')}
          </a>
        }
      />
      <Panel>
        <SupportQrForm />
      </Panel>
    </>
  )
}

export default function SupportPageSettingsRoute() {
  return <RequireAuth roles={['SUPERADMIN']}>{() => <SupportPageSettings />}</RequireAuth>
}
