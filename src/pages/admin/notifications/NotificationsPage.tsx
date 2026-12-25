import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { useFromHere } from '@/features/admin-materials/backLink'
import { NotificationItem } from '@/features/notifications/NotificationItem'
import { useMarkAllRead, useMarkRead, useNotifications } from '@/features/notifications/queries'
import type { AdminNotification } from '@/features/notifications/types'
import { useNotificationTarget } from '@/features/notifications/useNotificationTarget'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { Button, ErrorState, Pagination, Panel } from '@/shared/ui'
import { AdminPageHeader } from '../AdminPageHeader'
import styles from './NotificationsPage.module.css'

const PAGE_SIZE = 20

export default function NotificationsPage() {
  const { t } = useTranslation()
  const fromHere = useFromHere()
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const { data, isError, refetch, error } = useNotifications(page - 1, PAGE_SIZE)
  const markRead = useMarkRead()
  const targetOf = useNotificationTarget()
  const markAll = useMarkAllRead()
  useDocumentTitle(t('admin.notifications.title'))

  const open = (notification: AdminNotification) => {
    if (!notification.read) markRead.mutate(notification.id)
    const target = targetOf(notification)
    if (target) navigate(target, { state: fromHere })
  }

  return (
    <>
      <AdminPageHeader
        title={t('admin.notifications.title')}
        actions={
          <Button
            variant="secondary"
            disabled={markAll.isPending || !data?.items.some((item) => !item.read)}
            onClick={() => markAll.mutate(undefined)}
          >
            {t('admin.notifications.readAll')}
          </Button>
        }
      />
      <Panel className={styles.panel}>
        {isError ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : !data ? (
          <p className={styles.empty}>{t('admin.common.loading')}</p>
        ) : data.items.length === 0 ? (
          <p className={styles.empty}>{t('admin.notifications.empty')}</p>
        ) : (
          <div className={styles.list}>
            {data.items.map((notification) => (
              <NotificationItem key={notification.id} notification={notification} onOpen={open} />
            ))}
          </div>
        )}
      </Panel>
      {data && data.totalPages > 1 && (
        <Pagination page={page} totalPages={data.totalPages} onChange={setPage} />
      )}
    </>
  )
}
