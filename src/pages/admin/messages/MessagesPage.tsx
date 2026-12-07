import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useOutletContext, useSearchParams } from 'react-router'
import type { User } from '@/features/auth/types'
import { useRecipients, useSendMessage } from '@/features/messages/queries'
import type { MessageResult, Recipient } from '@/features/messages/types'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { Button, ErrorState, Field, Panel, TextArea, TextInput } from '@/shared/ui'
import { AdminPageHeader } from '../AdminPageHeader'
import styles from './MessagesPage.module.css'
import { AttachmentPicker } from './AttachmentPicker'
import { attachmentError } from './attachmentError'
import { MessagesTabs } from './MessagesTabs'

const SUBJECT_MAX = 200
const TEXT_MAX = 5000

const displayName = (recipient: Recipient) => recipient.fullName || recipient.username

export default function MessagesPage() {
  const { t } = useTranslation()
  const me = useOutletContext<User>()
  const [searchParams] = useSearchParams()
  const { data: recipients, isPending, isError, refetch, error } = useRecipients()
  const send = useSendMessage()
  useDocumentTitle(t('admin.messages.title'))

  const isSuperadmin = me.role === 'SUPERADMIN'
  const nobodyHasEmail = Boolean(recipients?.length) && !recipients?.some((r) => r.hasEmail)
  const presetTo = searchParams.get('to')
  const [selected, setSelected] = useState<string[]>(presetTo ? [presetTo] : [])
  const [subject, setSubject] = useState(searchParams.get('subject') ?? '')
  const [text, setText] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [touched, setTouched] = useState(false)
  const [result, setResult] = useState<MessageResult | null>(null)

  // An admin with nothing ticked writes to every superadmin, the backend handles that
  const errors = {
    recipients:
      isSuperadmin && selected.length === 0 ? t('admin.messages.noRecipients') : undefined,
    subject: !subject.trim() ? t('admin.common.required') : undefined,
    text: !text.trim() ? t('admin.common.required') : undefined,
    files: attachmentError(files, t),
  }
  const valid = Object.values(errors).every((error) => !error)
  const show = (error?: string) => (touched ? error : undefined)

  const toggle = (id: string, checked: boolean) =>
    setSelected((current) => (checked ? [...current, id] : current.filter((item) => item !== id)))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (!valid || nobodyHasEmail) return
    send.mutate(
      { recipientIds: selected, subject: subject.trim(), text: text.trim(), files },
      {
        onSuccess: (data) => {
          setResult(data)
          setSubject('')
          setText('')
          setFiles([])
          setTouched(false)
        },
      },
    )
  }

  const nameById = (id: string) => {
    const recipient = recipients?.find((r) => r.id === id)
    return recipient ? displayName(recipient) : id
  }

  return (
    <>
      <AdminPageHeader title={t('admin.messages.title')} />
      {isSuperadmin && <MessagesTabs />}

      {result && (
        <div className={styles.notice} role="status">
          <p>{t('admin.messages.sent', { names: result.sentTo.map(nameById).join(', ') })}</p>
          {result.withoutEmail.length > 0 && (
            <p className={styles.warning}>
              {t('admin.messages.withoutEmail', {
                names: result.withoutEmail.map(nameById).join(', '),
              })}
            </p>
          )}
        </div>
      )}

      <form className={styles.layout} onSubmit={submit} noValidate>
        <Panel title={t('admin.messages.recipients')}>
          {isError ? (
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : isPending ? (
            <p className={styles.muted}>{t('admin.common.loading')}</p>
          ) : recipients.length === 0 ? (
            <p className={styles.muted}>{t('admin.messages.empty')}</p>
          ) : (
            <>
              {!isSuperadmin && (
                <p className={styles.muted}>{t('admin.messages.allSuperadmins')}</p>
              )}
              <ul className={styles.list}>
                {recipients.map((recipient) => (
                  <li key={recipient.id}>
                    <label className={styles.recipient}>
                      <input
                        type="checkbox"
                        checked={selected.includes(recipient.id)}
                        disabled={!recipient.hasEmail}
                        onChange={(event) => toggle(recipient.id, event.target.checked)}
                      />
                      <span>
                        <strong>{displayName(recipient)}</strong>
                        <span className={styles.meta}>
                          {t(`admin.roles.${recipient.role}`)}
                          {!recipient.hasEmail && ` · ${t('admin.messages.noEmail')}`}
                        </span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </>
          )}
          {nobodyHasEmail && (
            <p className={styles.noEmailWarning} role="alert">
              {isSuperadmin
                ? t('admin.messages.nobodyHasEmail')
                : t('admin.messages.nobodyHasEmailAdmin')}
            </p>
          )}
          {show(errors.recipients) && <p className={styles.error}>{errors.recipients}</p>}
        </Panel>

        <Panel title={t('admin.messages.compose')}>
          <div className={styles.compose}>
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
            <Field label={t('admin.messages.text')} error={show(errors.text)}>
              {(id) => (
                <TextArea
                  id={id}
                  rows={10}
                  value={text}
                  maxLength={TEXT_MAX}
                  onChange={(event) => setText(event.target.value)}
                />
              )}
            </Field>
            <AttachmentPicker files={files} onChange={setFiles} error={errors.files} />
            {send.isError && (
              <p className={styles.error} role="alert">
                {send.error.message}
              </p>
            )}
            <div className={styles.actions}>
              <Button type="submit" disabled={send.isPending || nobodyHasEmail}>
                {send.isPending ? t('admin.messages.sending') : t('admin.messages.send')}
              </Button>
            </div>
          </div>
        </Panel>
      </form>
    </>
  )
}
