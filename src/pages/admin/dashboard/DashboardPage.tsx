import { useTranslation } from 'react-i18next'
import { Link, Navigate, useOutletContext } from 'react-router'
import { MaterialsTable } from '@/features/admin-materials/components/MaterialsTable'
import { useAdminMaterials, useMaterialStats } from '@/features/admin-materials/queries'
import type { MaterialStatus } from '@/features/admin-materials/types'
import type { User } from '@/features/auth/types'
import { adminPaths } from '@/layouts/AdminLayout/adminNav'
import { cx } from '@/shared/lib/cx'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { Panel } from '@/shared/ui'
import { AdminPageHeader } from '../AdminPageHeader'
import styles from './DashboardPage.module.css'

const STATS: MaterialStatus[] = ['DRAFT', 'PENDING_REVIEW', 'PUBLISHED', 'REJECTED']

// the superadmin starts from the publication requests
export default function DashboardRoute() {
  const user = useOutletContext<User>()
  if (user.role === 'SUPERADMIN') return <Navigate to={adminPaths.review} replace />
  return <DashboardPage user={user} />
}

function DashboardPage({ user }: { user: User }) {
  const { t } = useTranslation()
  const firstName = (user.fullName || user.username).split(' ')[0]
  useDocumentTitle(t('admin.nav.dashboard'))

  const stats = useMaterialStats()
  const recent = useAdminMaterials('my', {}, 0, 6)

  return (
    <>
      <AdminPageHeader title={t('admin.dashboard.greeting', { name: firstName })} />

      <div className={styles.stats}>
        {STATS.map((status) => (
          <StatCard
            key={status}
            status={status}
            value={stats.data && (stats.data.byStatus[status] ?? 0)}
          />
        ))}
      </div>

      <Panel
        title={t('admin.dashboard.recent')}
        actions={<Link to={adminPaths.myMaterials}>{t('admin.dashboard.all')}</Link>}
        className={styles.panel}
      >
        {recent.data?.items.length ? (
          <MaterialsTable
            materials={recent.data.items}
            linkTo={(material) => adminPaths.material(material.id)}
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
    </div>
  )
}
