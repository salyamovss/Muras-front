import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router'
import {
  useDeleteSupportRequest,
  useReplyToSupportRequest,
  useSetSupportStatus,
  useSupportRequest,
} from '@/features/support/queries'
import type { SupportRequest } from '@/features/support/types'
import { adminPaths } from '@/layouts/AdminLayout/adminNav'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { formatDate } from '@/shared/lib/format'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { Button, ErrorState, Field, Panel, TextArea, TextInput } from '@/shared/ui'
import { AdminPageHeader } from '../AdminPageHeader'
import { AttachmentPicker } from '../messages/AttachmentPicker'
import { attachmentError } from '../messages/attachmentError'
import { StatusBadge } from './StatusBadge'
import styles from './SupportRequests.module.css'

const SUBJECT_MAX = 200
const TEXT_MAX = 10000

export default function SupportRequestPage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const { data, isPending, isError, refetch } = useSupportRequest(id)
  useDocumentTitle(data ? data.name : t('admin.support.title'))

  const back = (
    <nav className={styles.breadcrumbs}>
      <Link to={adminPaths.supportRequests}>{t('admin.support.back')}</Link>
    </nav>
  )

  if (isError || isPending) {
    return (
      <>
        <AdminPageHeader title={t('admin.support.title')}>{back}</AdminPageHeader>
        {isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : (
          <p className={styles.muted}>{t('admin.common.loading')}</p>
        )}
      </>
    )
  }

  return (
    <>
      <AdminPageHeader title={data.name} actions={<StatusBadge status={data.status} />}>
        {back}
      </AdminPageHeader>
      <div className={styles.layout}>
        <div className={styles.column}>
          <RequestCard request={data} />
          {data.replies.length > 0 && <Replies request={data} />}
        </div>
        <ReplyForm request={data} />
      </div>
    </>
  )
}

function RequestCard({ request }: { request: SupportRequest }) {
  const { t } = useTranslation()
  const language = useUiLanguage()
  const navigate = useNavigate()
  const setStatus = useSetSupportStatus(request.id)
  const remove = useDeleteSupportRequest()
  const [confirmDelete, setConfirmDelete] = useState(false)

  return (
    <Panel title={t('admin.support.message')}>
      <dl className={styles.meta}>
        <div>
          <dt>{t('admin.support.columns.from')}</dt>
          <dd>
            {request.name} · <a href={`mailto:${request.email}`}>{request.email}</a>
          </dd>
        </div>
        <div>
          <dt>{t('admin.support.columns.date')}</dt>
          <dd>{formatDate(request.createdAt, language)}</dd>
        </div>
        {request.language && (
          <div>
            <dt>{t('admin.support.siteLanguage')}</dt>
            <dd>{t(`languages.${request.language}`)}</dd>
          </div>
        )}
      </dl>
      <p className={styles.messageText}>{request.message}</p>

      <div className={styles.cardActions}>
        <Button
          variant="secondary"
          size="sm"
          disabled={setStatus.isPending}
          onClick={() => setStatus.mutate(request.status === 'NEW' ? 'PROCESSED' : 'NEW')}
        >
          {request.status === 'NEW' ? t('admin.support.markProcessed') : t('admin.support.reopen')}
        </Button>
        {confirmDelete ? (
          <>
            <Button
              variant="secondary"
              size="sm"
              disabled={remove.isPending}
              onClick={() =>
                remove.mutate(request.id, {
                  onSuccess: () => navigate(adminPaths.supportRequests, { replace: true }),
                })
              }
            >
              {t('admin.support.confirmDelete')}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
              {t('admin.common.cancel')}
            </Button>
          </>
        ) : (
          <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(true)}>
            {t('admin.support.delete')}
          </Button>
        )}
      </div>
      {(setStatus.isError || remove.isError) && (
        <p className={styles.error} role="alert">
          {(setStatus.error ?? remove.error)?.message}
        </p>
      )}
    </Panel>
  )
}

function Replies({ request }: { request: SupportRequest }) {
  const { t } = useTranslation()
  const language = useUiLanguage()
  return (
    <Panel title={t('admin.support.replies')}>
      <ol className={styles.replies}>
        {request.replies.map((reply) => (
          <li key={reply.id} className={styles.reply}>
            <p className={styles.replyHead}>
              <strong>{reply.subject}</strong>
              <span className={styles.muted}>
                {formatDate(reply.sentAt, language)}
                {reply.sentBy && ` · ${reply.sentBy}`}
              </span>
            </p>
            <p className={styles.messageText}>{reply.text}</p>
            {reply.attachmentNames.length > 0 && (
              <p className={styles.muted}>
                {t('admin.support.attached', { names: reply.attachmentNames.join(', ') })}
              </p>
            )}
          </li>
        ))}
      </ol>
    </Panel>
  )
}

function ReplyForm({ request }: { request: SupportRequest }) {
  const { t } = useTranslation()
  const reply = useReplyToSupportRequest(request.id)
  const [subject, setSubject] = useState(() => t('admin.support.defaultSubject'))
  const [text, setText] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [touched, setTouched] = useState(false)
  const [sent, setSent] = useState(false)

  const errors = {
    subject: !subject.trim() ? t('admin.common.required') : undefined,
    text: !text.trim() ? t('admin.common.required') : undefined,
    files: attachmentError(files, t),
  }
  const valid = Object.values(errors).every((error) => !error)
  const show = (error?: string) => (touched ? error : undefined)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (!valid) return
    reply.mutate(
      { subject: subject.trim(), text: text.trim(), files },
      {
        onSuccess: () => {
          setText('')
          setFiles([])
          setTouched(false)
          setSent(true)
        },
      },
    )
  }

  return (
    <Panel title={t('admin.support.replyTitle')}>
      <form className={styles.form} onSubmit={submit} noValidate>
        <p className={styles.muted}>{t('admin.support.replyLead', { email: request.email })}</p>
        {sent && (
          <p className={styles.sent} role="status">
            {t('admin.support.sent', { email: request.email })}
          </p>
        )}
        <Field label={t('admin.messages.subject')} error={show(errors.subject)}>
          {(id) => (
            <TextInput
              id={id}
              value={subject}
              maxLength={SUBJECT_MAX}
              onChange={(event) => setSubject(event.target.value)}
            />
          )}
        </Field>
        <Field
          label={t('admin.messages.text')}
          error={show(errors.text)}
          hint={t('admin.support.quoteHint')}
        >
          {(id) => (
            <TextArea
              id={id}
              rows={9}
              value={text}
              maxLength={TEXT_MAX}
              onChange={(event) => {
                setText(event.target.value)
                setSent(false)
              }}
            />
          )}
        </Field>
        <AttachmentPicker files={files} onChange={setFiles} error={errors.files} />
        {reply.isError && (
          <p className={styles.error} role="alert">
            {reply.error.message}
          </p>
        )}
        <div className={styles.formActions}>
          <Button type="submit" disabled={reply.isPending}>
            {reply.isPending ? t('admin.messages.sending') : t('admin.support.send')}
          </Button>
        </div>
      </form>
    </Panel>
  )
}
