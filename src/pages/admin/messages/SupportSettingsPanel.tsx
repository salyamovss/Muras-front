import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useSupportSettings, useUpdateSupportSettings } from '@/features/support/queries'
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
