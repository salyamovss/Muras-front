import { useTranslation } from 'react-i18next'
import type { SupportRequestStatus } from '@/features/support/types'
import { cx } from '@/shared/lib/cx'
import table from '../adminTable.module.css'

export function StatusBadge({ status }: { status: SupportRequestStatus }) {
  const { t } = useTranslation()
  return (
    <span className={cx(table.badge, status === 'NEW' ? table.badgeAccent : table.badgeOk)}>
      {t(`admin.support.status.${status}`)}
    </span>
  )
}
