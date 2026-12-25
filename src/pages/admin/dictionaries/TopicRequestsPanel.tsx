import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useAnswerTopicRequest, useTopicRequests } from '@/features/topic-requests/queries'
import type { TopicRequest } from '@/features/topic-requests/types'
import { adminPaths } from '@/layouts/AdminLayout/adminNav'
import { Button, ErrorState, Field, Modal, Panel, TextArea } from '@/shared/ui'
import { EntryModal } from './EntryModal'
import styles from './DictionariesPage.module.css'

type Dialog = { type: 'approve' | 'decline'; request: TopicRequest }

export function TopicRequestsPanel() {
  const { t } = useTranslation()
  const { data, isError, error, refetch } = useTopicRequests()
  const answer = useAnswerTopicRequest()
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const [reason, setReason] = useState('')
  const [touched, setTouched] = useState(false)

  if (isError) return <ErrorState error={error} onRetry={() => void refetch()} />
  if (!data?.length) return null

  const open = (next: Dialog) => {
    answer.reset()
    setReason('')
    setTouched(false)
    setDialog(next)
  }
  const close = () => setDialog(null)

  const decline = (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (!dialog || !reason.trim()) return
    answer.mutate(
      { type: 'decline', id: dialog.request.id, reason: reason.trim() },
      { onSuccess: close },
    )
  }

  return (
    <Panel tone="warm" title={t('admin.topicRequest.panelTitle')} className={styles.requests}>
      <ul className={styles.requestList}>
        {data.map((request) => (
          <li key={request.id} className={styles.request}>
            <div className={styles.requestText}>
              <strong>{request.name}</strong>
              <span className={styles.muted}>
                {t('admin.topicRequest.from', { name: request.requestedBy })}
                {request.materialId && (
                  <>
                    {' · '}
                    <Link to={adminPaths.material(request.materialId)}>
                      {request.materialTitle || t('admin.materials.untitled')}
                    </Link>
                  </>
                )}
              </span>
              {request.comment && <span className={styles.requestComment}>{request.comment}</span>}
            </div>
            <div className={styles.requestActions}>
              <Button size="sm" onClick={() => open({ type: 'approve', request })}>
                {t('admin.dictionaries.add.categories')}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => open({ type: 'decline', request })}
              >
                {t('admin.topicRequest.decline')}
              </Button>
            </div>
          </li>
        ))}
      </ul>

      {dialog?.type === 'approve' && (
        <EntryModal
          kind="categories"
          initialNames={{ [dialog.request.language ?? 'ru']: dialog.request.name }}
          alwaysVisible
          busy={answer.isPending}
          error={answer.isError ? answer.error.message : null}
          onClose={close}
          onSubmit={(body) =>
            answer.mutate({ type: 'approve', id: dialog.request.id, body }, { onSuccess: close })
          }
        />
      )}

      <Modal
        open={dialog?.type === 'decline'}
        title={t('admin.topicRequest.declineTitle', { name: dialog?.request.name ?? '' })}
        description={t('admin.topicRequest.declineText')}
        onClose={close}
        footer={
          <>
            <Button variant="secondary" onClick={close}>
              {t('admin.common.cancel')}
            </Button>
            <Button type="submit" form="decline-topic-form" disabled={answer.isPending}>
              {t('admin.topicRequest.decline')}
            </Button>
          </>
        }
      >
        <form id="decline-topic-form" onSubmit={decline} noValidate>
          <Field
            label={t('admin.topicRequest.reason')}
            error={touched && !reason.trim() ? t('admin.common.required') : undefined}
          >
            {(id) => (
              <TextArea
                id={id}
                rows={3}
                value={reason}
                maxLength={2000}
                onChange={(event) => setReason(event.target.value)}
              />
            )}
          </Field>
          {answer.isError && <p className={styles.error}>{answer.error.message}</p>}
        </form>
      </Modal>
    </Panel>
  )
}
