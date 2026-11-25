import { useTranslation } from 'react-i18next'
import { cx } from '@/shared/lib/cx'
import type { MaterialStatus } from '../types'
import styles from './StatusBadge.module.css'

export function StatusBadge({ status }: { status: MaterialStatus }) {
  const { t } = useTranslation()
  return <span className={cx(styles.badge, styles[status])}>{t(`admin.status.${status}`)}</span>
}
