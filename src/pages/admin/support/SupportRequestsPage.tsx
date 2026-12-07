import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useSupportRequests } from '@/features/support/queries'
import type { SupportRequestStatus } from '@/features/support/types'
import { adminPaths } from '@/layouts/AdminLayout/adminNav'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { cx } from '@/shared/lib/cx'
import { formatDate } from '@/shared/lib/format'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { ErrorState, Pagination, Panel } from '@/shared/ui'
import { AdminPageHeader } from '../AdminPageHeader'
import table from '../adminTable.module.css'
import page from '../materials/AdminMaterialsPage.module.css'
import { MessagesTabs } from '../messages/MessagesTabs'
import { SupportEmailPanel } from '../messages/SupportSettings'
import { StatusBadge } from './StatusBadge'
import styles from './SupportRequests.module.css'

const PAGE_SIZE = 20
const TABS: (SupportRequestStatus | '')[] = ['NEW', 'PROCESSED', '']

export default function SupportRequestsPage() {
  const { t } = useTranslation()
  const language = useUiLanguage()
  useDocumentTitle(t('admin.messages.title'))

  const [status, setStatus] = useState<SupportRequestStatus | ''>('NEW')
  const [current, setCurrent] = useState(1)
  const { data, isPending, isError, refetch, isPlaceholderData, error } = useSupportRequests(
    status || undefined,
    current - 1,
    PAGE_SIZE,
  )

  return (
    <>
      <AdminPageHeader title={t('admin.messages.title')} />
      <MessagesTabs />

      <div className={page.tabs} role="group">
        {TABS.map((tab) => (
          <button
            key={tab || 'all'}
            type="button"
            className={cx(page.tab, status === tab && page.tabActive)}
            aria-pressed={status === tab}
            onClick={() => {
              setStatus(tab)
              setCurrent(1)
            }}
          >
            {t(`admin.support.tabs.${tab || 'ALL'}`)}
          </button>
        ))}
      </div>

      <Panel
        title={data ? t('admin.support.count', { count: data.totalItems }) : undefined}
        className={cx(isPlaceholderData && page.stale)}
      >
        {isError ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : isPending ? (
          <p className={page.muted}>{t('admin.common.loading')}</p>
        ) : data.items.length === 0 ? (
          <p className={page.muted}>{t('admin.support.empty')}</p>
        ) : (
          <div className={table.wrapper}>
            <table className={table.table}>
              <thead>
                <tr>
                  <th>{t('admin.support.columns.from')}</th>
                  <th>{t('admin.support.columns.message')}</th>
                  <th>{t('admin.support.columns.date')}</th>
                  <th>{t('admin.support.columns.status')}</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((item) => (
                  <tr key={item.id}>
                    <td className={table.titleCell}>
                      <Link to={adminPaths.supportRequest(item.id)} className={table.title}>
                        {item.name}
                      </Link>
                      <span className={table.sub}>{item.email}</span>
                    </td>
                    <td data-label={t('admin.support.columns.message')}>
                      <span className={styles.preview}>{item.message}</span>
                    </td>
                    <td className={table.muted} data-label={t('admin.support.columns.date')}>
                      {formatDate(item.createdAt, language)}
                    </td>
                    <td data-label={t('admin.support.columns.status')}>
                      <StatusBadge status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {data && (
        <div className={page.pagination}>
          <Pagination page={current} totalPages={data.totalPages} onChange={setCurrent} />
        </div>
      )}

      <SupportEmailPanel />
    </>
  )
}
