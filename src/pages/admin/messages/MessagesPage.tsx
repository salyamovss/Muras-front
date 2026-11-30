import { useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import { useOutletContext, useSearchParams } from 'react-router'
import type { User } from '@/features/auth/types'
import { useRecipients, useSendMessage } from '@/features/messages/queries'
import { ATTACHMENT_LIMITS, type MessageResult, type Recipient } from '@/features/messages/types'
import { formatFileSize } from '@/shared/lib/format'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { Button, ErrorState, Field, Panel, TextArea, TextInput } from '@/shared/ui'
import { AdminPageHeader } from '../AdminPageHeader'
import styles from './MessagesPage.module.css'
import { SupportSettingsPanel } from './SupportSettingsPanel'

const SUBJECT_MAX = 200
const TEXT_MAX = 5000

const displayName = (recipient: Recipient) => recipient.fullName || recipient.username

function attachmentError(files: File[], t: TFunction) {
  if (files.length > ATTACHMENT_LIMITS.maxFiles) {
    return t('admin.messages.tooManyFiles', { count: ATTACHMENT_LIMITS.maxFiles })
  }
  const large = files.find((file) => file.size > ATTACHMENT_LIMITS.maxFileSize)
  if (large) return t('admin.messages.fileTooLarge', { name: large.name })
  const total = files.reduce((sum, file) => sum + file.size, 0)
  if (total > ATTACHMENT_LIMITS.maxTotalSize) return t('admin.messages.filesTooLarge')
  return undefined
}

export default function MessagesPage() {
  const { t } = useTranslation()
  const me = useOutletContext<User>()
  const [searchParams] = useSearchParams()
  const { data: recipients, isPending, isError, refetch } = useRecipients()
  const send = useSendMessage()
  useDocumentTitle(t('admin.messages.title'))

  const isSuperadmin = me.role === 'SUPERADMIN'
  const presetTo = searchParams.get('to')
  const [selected, setSelected] = useState<string[]>(presetTo ? [presetTo] : [])
  const [subject, setSubject] = useState(searchParams.get('subject') ?? '')
  const [text, setText] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const fileInput = useRef<HTMLInputElement>(null)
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
    if (!valid) return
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
      <AdminPageHeader
        title={t('admin.messages.title')}
        lead={isSuperadmin ? t('admin.messages.leadSuperadmin') : t('admin.messages.leadAdmin')}
      />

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
            <ErrorState onRetry={() => void refetch()} />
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
            <Field
              label={t('admin.messages.text')}
              error={show(errors.text)}
              hint={t('admin.messages.replyHint')}
            >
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
            <div className={styles.attachments}>
              <input
                ref={fileInput}
                type="file"
                multiple
                hidden
                accept={ATTACHMENT_LIMITS.accept}
                onChange={(event) => {
                  const added = Array.from(event.target.files ?? [])
                  setFiles((current) => [...current, ...added])
                  event.target.value = ''
                }}
              />
              {files.length > 0 && (
                <ul className={styles.files}>
                  {files.map((file, index) => (
                    <li key={`${file.name}-${index}`}>
                      <span className={styles.fileName}>{file.name}</span>
                      <span className={styles.meta}>{formatFileSize(file.size)}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setFiles((current) => current.filter((_, i) => i !== index))}
                      >
                        {t('admin.form.remove')}
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
              <div>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={files.length >= ATTACHMENT_LIMITS.maxFiles}
                  onClick={() => fileInput.current?.click()}
                >
                  {t('admin.messages.attach')}
                </Button>
                <p className={styles.hint}>{t('admin.messages.attachHint')}</p>
              </div>
              {errors.files && <p className={styles.error}>{errors.files}</p>}
            </div>
            {send.isError && (
              <p className={styles.error} role="alert">
                {send.error.message}
              </p>
            )}
            <div className={styles.actions}>
              <Button type="submit" disabled={send.isPending}>
                {send.isPending ? t('admin.messages.sending') : t('admin.messages.send')}
              </Button>
            </div>
          </div>
        </Panel>
      </form>

      {isSuperadmin && <SupportSettingsPanel />}
    </>
  )
}
