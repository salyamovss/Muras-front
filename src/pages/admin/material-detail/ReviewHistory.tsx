import { useTranslation } from 'react-i18next'
import { useReviewHistory } from '@/features/admin-materials/queries'
import type { AdminMaterial, ReviewDecision } from '@/features/admin-materials/types'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { cx } from '@/shared/lib/cx'
import { formatDate } from '@/shared/lib/format'
import { Panel } from '@/shared/ui'
import table from '../adminTable.module.css'
import { useVersionLabel } from './useVersionLabel'
import styles from './ReviewHistory.module.css'

const DECISION_BADGE: Record<ReviewDecision, string | undefined> = {
  PENDING: table.badgeAccent,
  REJECTED: table.badgeOff,
  APPROVED: table.badgeOk,
}

export function ReviewHistory({ material }: { material: AdminMaterial }) {
  const { t } = useTranslation()
  const language = useUiLanguage()
  const versionLabel = useVersionLabel(material)
  const { data: reviews } = useReviewHistory(material.id, material.materialStatus !== 'DRAFT')

  if (!reviews?.length) return null

  return (
    <Panel title={t('admin.history.title')} className={styles.panel}>
      <ol className={styles.list}>
        {reviews.map((review) => (
          <li key={review.id} className={styles.item}>
            <div className={styles.head}>
              <strong>{t(`admin.requests.type.${review.requestType}`)}</strong>
              <span className={cx(table.badge, DECISION_BADGE[review.decision])}>
                {t(`admin.requests.decision.${review.decision}`)}
              </span>
            </div>
            <p className={styles.meta}>
              {t('admin.history.requested', {
                name: review.requestedByName ?? review.requestedByUsername ?? '—',
                date: formatDate(review.requestedAt, language),
              })}
              {review.decidedAt &&
                ` · ${t('admin.history.decided', {
                  name: review.decidedByName ?? review.decidedByUsername ?? '—',
                  date: formatDate(review.decidedAt, language),
                })}`}
            </p>
            {review.requestReason && (
              <p className={styles.text}>
                {t('admin.detail.reason')}: {review.requestReason}
              </p>
            )}
            {review.decisionComment && (
              <p className={styles.text}>
                {t('admin.detail.comment')}: {review.decisionComment}
              </p>
            )}
            {review.remarks && review.remarks.length > 0 && (
              <ul className={styles.remarks}>
                {review.remarks.map((remark) => (
                  <li key={remark.id}>
                    <span className={styles.version}>{versionLabel(remark.versionCode)}</span>
                    {remark.text}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </Panel>
  )
}
