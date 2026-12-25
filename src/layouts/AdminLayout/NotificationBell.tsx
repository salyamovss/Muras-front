import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { NotificationItem } from '@/features/notifications/NotificationItem'
import {
  useMarkAllRead,
  useMarkRead,
  useNotifications,
  useUnreadCount,
} from '@/features/notifications/queries'
import type { AdminNotification } from '@/features/notifications/types'
import { useNotificationTarget } from '@/features/notifications/useNotificationTarget'
import { Icon } from '@/shared/ui'
import { adminPaths } from './adminNav'
import styles from './NotificationBell.module.css'

const PREVIEW_SIZE = 5

export function NotificationBell() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const unread = useUnreadCount()
  const list = useNotifications(0, PREVIEW_SIZE, open)
  const markRead = useMarkRead()
  const targetOf = useNotificationTarget()
  const markAll = useMarkAllRead()
  const count = unread.data ?? 0

  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (
        event instanceof KeyboardEvent
          ? event.key === 'Escape'
          : !root.current?.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  const openItem = (notification: AdminNotification) => {
    if (!notification.read) markRead.mutate(notification.id)
    setOpen(false)
    const target = targetOf(notification)
    if (target) navigate(target)
  }

  return (
    <div className={styles.root} ref={root}>
      <button
        type="button"
        className={styles.bell}
        aria-label={t('admin.notifications.title')}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <Icon name="bell" size={20} />
        {count > 0 && <span className={styles.badge}>{count > 99 ? '99+' : count}</span>}
      </button>

      {open && (
        <div className={styles.panel} role="dialog" aria-label={t('admin.notifications.title')}>
          <div className={styles.header}>
            <div>
              <p className={styles.heading}>{t('admin.notifications.title')}</p>
              <p className={styles.sub}>
                {count > 0
                  ? t('admin.notifications.newCount', { count })
                  : t('admin.notifications.noNew')}
              </p>
            </div>
            {count > 0 && (
              <button
                type="button"
                className={styles.link}
                disabled={markAll.isPending}
                onClick={() => markAll.mutate(undefined)}
              >
                {t('admin.notifications.readAll')}
              </button>
            )}
          </div>
          <div className={styles.list}>
            {list.isError ? (
              <p className={styles.empty}>{t('admin.notifications.loadError')}</p>
            ) : !list.data ? (
              <p className={styles.empty}>{t('admin.common.loading')}</p>
            ) : list.data.items.length === 0 ? (
              <p className={styles.empty}>{t('admin.notifications.empty')}</p>
            ) : (
              list.data.items.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onOpen={openItem}
                />
              ))
            )}
          </div>
          <Link
            to={adminPaths.notifications}
            className={styles.footer}
            onClick={() => setOpen(false)}
          >
            {t('admin.notifications.all')}
          </Link>
        </div>
      )}
    </div>
  )
}
