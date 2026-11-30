import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { supportQrUrl } from '@/features/support/api'
import {
  useDeleteSupportQr,
  useSupportPage,
  useSupportSettings,
  useUpdateSupportSettings,
  useUploadSupportQr,
} from '@/features/support/queries'
import type { SupportSettings } from '@/features/support/types'
import { Button, ErrorState, Field, Panel, TextInput } from '@/shared/ui'
import styles from './MessagesPage.module.css'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function SupportSettingsPanel() {
  const { t } = useTranslation()
  const settings = useSupportSettings()

  return (
    <Panel title={t('admin.messages.support.title')} className={styles.supportPanel}>
      <p className={styles.muted}>{t('admin.messages.support.lead')}</p>
      {settings.isError ? (
        <ErrorState onRetry={() => void settings.refetch()} />
      ) : settings.isPending ? (
        <p className={styles.muted}>{t('admin.common.loading')}</p>
      ) : (
        <SupportSettingsForm settings={settings.data} />
      )}
      <SupportQrForm />
    </Panel>
  )
}

function SupportSettingsForm({ settings }: { settings: SupportSettings }) {
  const { t } = useTranslation()
  const update = useUpdateSupportSettings()
  const [email, setEmail] = useState(settings.email ?? '')

  const trimmed = email.trim()
  const invalid = trimmed !== '' && !EMAIL_PATTERN.test(trimmed)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (invalid) return
    update.mutate(trimmed)
  }

  return (
    <form className={styles.supportForm} onSubmit={submit} noValidate>
      <Field
        label={t('admin.messages.support.email')}
        error={invalid ? t('admin.messages.support.invalid') : undefined}
        hint={
          settings.defaultEmail
            ? t('admin.messages.support.defaultEmail', { email: settings.defaultEmail })
            : t('admin.messages.support.hint')
        }
      >
        {(id) => (
          <TextInput
            id={id}
            type="email"
            value={email}
            maxLength={254}
            placeholder={settings.defaultEmail ?? ''}
            onChange={(event) => {
              setEmail(event.target.value)
              update.reset()
            }}
          />
        )}
      </Field>

      <p className={settings.recipients.length ? styles.muted : styles.warning}>
        {settings.recipients.length
          ? t('admin.messages.support.current', { emails: settings.recipients.join(', ') })
          : t('admin.messages.support.nobody')}
      </p>

      {update.isError && (
        <p className={styles.error} role="alert">
          {update.error.message}
        </p>
      )}

      <div className={styles.supportActions}>
        {update.isSuccess && (
          <span className={styles.saved}>{t('admin.messages.support.saved')}</span>
        )}
        <Button type="submit" disabled={update.isPending || invalid}>
          {t('admin.common.save')}
        </Button>
      </div>
    </form>
  )
}

function SupportQrForm() {
  const { t } = useTranslation()
  const page = useSupportPage()
  const upload = useUploadSupportQr()
  const remove = useDeleteSupportQr()
  const input = useRef<HTMLInputElement>(null)
  const version = page.data?.qrVersion ?? null
  const busy = upload.isPending || remove.isPending
  const error = upload.error ?? remove.error

  const choose = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) upload.mutate(file)
  }

  return (
    <div className={styles.qrBlock}>
      <h3 className={styles.qrTitle}>{t('admin.messages.support.qrTitle')}</h3>
      <p className={styles.muted}>{t('admin.messages.support.qrLead')}</p>
      <div className={styles.qrRow}>
        {version !== null ? (
          <img className={styles.qrPreview} src={supportQrUrl(version)} alt="QR" />
        ) : (
          <p className={styles.qrEmpty}>{t('admin.messages.support.qrNone')}</p>
        )}
        <div className={styles.qrActions}>
          <input
            ref={input}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            hidden
            onChange={choose}
          />
          <Button disabled={busy} onClick={() => input.current?.click()}>
            {upload.isPending
              ? t('admin.messages.support.qrUploading')
              : version !== null
                ? t('admin.messages.support.qrReplace')
                : t('admin.messages.support.qrUpload')}
          </Button>
          {version !== null && (
            <Button variant="secondary" disabled={busy} onClick={() => remove.mutate()}>
              {t('admin.messages.support.qrDelete')}
            </Button>
          )}
          <p className={styles.meta}>{t('admin.messages.support.qrHint')}</p>
        </div>
      </div>
      {error && (
        <p className={styles.error} role="alert">
          {error.message}
        </p>
      )}
    </div>
  )
}
