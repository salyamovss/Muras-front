import { useTranslation } from 'react-i18next'
import { Link, useOutletContext } from 'react-router'
import type { MaterialScope } from '@/features/admin-materials/api'
import { MaterialsTable } from '@/features/admin-materials/components/MaterialsTable'
import { useAdminMaterials, useMaterialStats } from '@/features/admin-materials/queries'
import type { MaterialStatus } from '@/features/admin-materials/types'
import { hasPermission } from '@/features/auth/permissions'
import type { User } from '@/features/auth/types'
import { useStorageUsage } from '@/features/storage/queries'
import { adminPaths } from '@/layouts/AdminLayout/adminNav'
import { cx } from '@/shared/lib/cx'
import { formatFileSize } from '@/shared/lib/format'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { Panel } from '@/shared/ui'
import { AdminPageHeader } from '../AdminPageHeader'
import styles from './DashboardPage.module.css'

const STATS: Record<User['role'], MaterialStatus[]> = {
  ADMIN: ['DRAFT', 'PENDING_REVIEW', 'PUBLISHED', 'REJECTED'],
  SUPERADMIN: ['PENDING_REVIEW', 'DELETE_REQUESTED', 'PUBLISHED', 'REJECTED'],
}

export default function DashboardPage() {
  const { t } = useTranslation()
  const user = useOutletContext<User>()
  const scope: MaterialScope = user.role === 'SUPERADMIN' ? 'all' : 'my'
  const firstName = (user.fullName || user.username).split(' ')[0]
  useDocumentTitle(t('admin.nav.dashboard'))

  const isSuperadmin = user.role === 'SUPERADMIN'
  const stats = useMaterialStats()
  const recent = useAdminMaterials(scope, {}, 0, 6)
  const pending = useAdminMaterials('all', { status: 'PENDING_REVIEW' }, 0, 5, isSuperadmin)
  const storage = useStorageUsage(hasPermission(user, 'STORAGE_VIEW'))
  const disk = storage.data?.disk
  const listPath = isSuperadmin ? adminPaths.allMaterials : adminPaths.myMaterials

  return (
    <>
      <AdminPageHeader title={t('admin.dashboard.greeting', { name: firstName })} />

      {disk?.lowSpace && (
        <p className={styles.warning} role="alert">
          {t('admin.storage.dashboardWarning', { free: formatFileSize(disk.freeBytes) ?? '0 B' })}{' '}
          <Link to={adminPaths.storage}>{t('admin.storage.dashboardLink')}</Link>
        </p>
      )}

      <div className={styles.stats}>
        {STATS[user.role].map((status) => (
          <StatCard
            key={status}
            status={status}
            value={stats.data && (stats.data.byStatus[status] ?? 0)}
          />
        ))}
      </div>

      {isSuperadmin && (
        <Panel
          title={t('admin.dashboard.requests')}
          actions={<Link to={adminPaths.review}>{t('admin.nav.publicationRequests')}</Link>}
          className={styles.panel}
        >
          {pending.data?.items.length ? (
            <MaterialsTable
              materials={pending.data.items}
              linkTo={(material) => adminPaths.material(material.id)}
              showAuthor
            />
          ) : (
            <p className={styles.empty}>{t('admin.dashboard.empty')}</p>
          )}
        </Panel>
      )}

      <Panel
        title={t('admin.dashboard.recent')}
        actions={<Link to={listPath}>{t('admin.dashboard.all')}</Link>}
        className={styles.panel}
      >
        {recent.data?.items.length ? (
          <MaterialsTable
            materials={recent.data.items}
            linkTo={(material) => adminPaths.material(material.id)}
            showAuthor={isSuperadmin}
          />
        ) : (
          <p className={styles.empty}>
            {recent.isPending ? t('admin.common.loading') : t('admin.dashboard.empty')}
          </p>
        )}
      </Panel>
    </>
  )
}

function StatCard({ status, value }: { status: MaterialStatus; value: number | undefined }) {
  const { t } = useTranslation()
  return (
    <div className={cx(styles.stat, styles[status])}>
      <p className={styles.statLabel}>{t(`admin.status.${status}`)}</p>
      <p className={styles.statValue}>{value ?? '–'}</p>
      <p className={styles.statHint}>{t(`admin.statusHint.${status}`)}</p>
    </div>
  )
}
