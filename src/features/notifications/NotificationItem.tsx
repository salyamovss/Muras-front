import { useTranslation } from 'react-i18next'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { cx } from '@/shared/lib/cx'
import { formatKyDayMonth } from '@/shared/lib/format'
import type { AdminNotification, NotificationType } from './types'
import styles from './NotificationItem.module.css'

const TONE: Record<NotificationType, string> = {
  SUBMITTED: styles.accent,
  REVIEW_REQUESTED: styles.accent,
  DELETION_REQUESTED: styles.accent,
  PUBLISHED: styles.ok,
  DELETION_REJECTED: styles.ok,
  RETURNED: styles.error,
  DELETION_APPROVED: styles.info,
  UNPUBLISHED: styles.info,
  TOPIC_REQUESTED: styles.accent,
  TOPIC_ADDED: styles.ok,
  TOPIC_DECLINED: styles.error,
}

const LOCALES: Record<string, string> = { ky: 'ky-KG', ru: 'ru-RU', en: 'en-GB' }

function useRelativeTime() {
  const { t } = useTranslation()
  const language = useUiLanguage()
  return (iso: string) => {
    const date = new Date(iso)
    const minutes = Math.round((Date.now() - date.getTime()) / 60_000)
    if (minutes < 1) return t('admin.notifications.justNow')
    if (minutes < 60) return t('admin.notifications.minutesAgo', { count: minutes })
    const time = date.toLocaleTimeString(LOCALES[language], { hour: '2-digit', minute: '2-digit' })
    const today = new Date()
    const yesterday = new Date(today.getTime() - 86_400_000)
    if (date.toDateString() === today.toDateString())
      return t('admin.notifications.today', { time })
    if (date.toDateString() === yesterday.toDateString()) {
      return t('admin.notifications.yesterday', { time })
    }
    if (language === 'ky') return `${formatKyDayMonth(date)}, ${time}`
    return date.toLocaleString(LOCALES[language], {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
  }
}

interface NotificationItemProps {
  notification: AdminNotification
  onOpen: (notification: AdminNotification) => void
}

export function NotificationItem({ notification, onOpen }: NotificationItemProps) {
  const { t } = useTranslation()
  const relative = useRelativeTime()
  const title = notification.materialTitle || t('admin.materials.untitled')

  return (
    <button
      type="button"
      className={cx(styles.item, !notification.read && styles.unread)}
      onClick={() => onOpen(notification)}
    >
      <span
        className={cx(styles.dot, TONE[notification.type], notification.read && styles.dotRead)}
        aria-hidden="true"
      />
      <span className={styles.body}>
        <strong className={styles.title}>
          {t(`admin.notifications.types.${notification.type}.title`)}
        </strong>
        <span className={styles.text}>
          {t(`admin.notifications.types.${notification.type}.text`, {
            title,
            topic: notification.topicName ?? '',
            name: notification.actorName ?? '',
          })}
        </span>
        {notification.topicName && notification.materialTitle && (
          <span className={styles.text}>
            {t('admin.notifications.forMaterial', { title: notification.materialTitle })}
          </span>
        )}
        {notification.comment && <span className={styles.comment}>{notification.comment}</span>}
        <span className={styles.time}>{relative(notification.createdAt)}</span>
      </span>
    </button>
  )
}
