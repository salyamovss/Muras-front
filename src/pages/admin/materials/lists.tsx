import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { RequireAuth } from '@/features/auth/components/RequireAuth'
import type { Permission, Role } from '@/features/auth/types'
import ReviewRequestsPage from '../requests/ReviewRequestsPage'
import AdminMaterialsPage from './AdminMaterialsPage'

function Guard({
  role,
  permission,
  children,
}: {
  role: Role
  permission?: Permission
  children: ReactNode
}) {
  return (
    <RequireAuth roles={[role]} permission={permission}>
      {() => children}
    </RequireAuth>
  )
}

export function MyMaterialsPage() {
  const { t } = useTranslation()
  return (
    <Guard role="ADMIN">
      <AdminMaterialsPage scope="my" title={t('admin.materials.title')} showCreate />
    </Guard>
  )
}

export function MyRequestsPage() {
  const { t } = useTranslation()
  return (
    <Guard role="ADMIN" permission="REQUEST_HISTORY_VIEW">
      <ReviewRequestsPage scope="my" title={t('admin.materials.requestsTitle')} />
    </Guard>
  )
}

export function ReviewQueuePage() {
  const { t } = useTranslation()
  return (
    <Guard role="SUPERADMIN">
      <ReviewRequestsPage scope="all" title={t('admin.materials.reviewTitle')} />
    </Guard>
  )
}

export function AllMaterialsPage() {
  const { t } = useTranslation()
  return (
    <Guard role="SUPERADMIN">
      <AdminMaterialsPage scope="all" title={t('admin.materials.allTitle')} />
    </Guard>
  )
}

export function PublishedMaterialsPage() {
  const { t } = useTranslation()
  return (
    <Guard role="SUPERADMIN">
      <AdminMaterialsPage
        scope="all"
        title={t('admin.materials.publishedTitle')}
        fixedStatus="PUBLISHED"
      />
    </Guard>
  )
}

export function ArchivePage() {
  const { t } = useTranslation()
  return (
    <Guard role="SUPERADMIN">
      <AdminMaterialsPage scope="all" title={t('admin.archive.title')} fixedStatus="ARCHIVED" />
    </Guard>
  )
}
