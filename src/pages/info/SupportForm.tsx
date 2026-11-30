import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useSendSupportMessage } from '@/features/support/queries'
import { ApiError } from '@/shared/api/http'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { Button, Field, TextArea, TextInput } from '@/shared/ui'
import styles from './SupportForm.module.css'

const NAME_MAX = 100
const EMAIL_MAX = 254
const MESSAGE_MIN = 10
const MESSAGE_MAX = 5000
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function SupportForm() {
  const { t } = useTranslation()
  const language = useUiLanguage()
  const send = useSendSupportMessage()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('')
  const [touched, setTouched] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  const errors = {
    name: !name.trim() ? t('supportForm.required') : undefined,
    email: !email.trim()
      ? t('supportForm.required')
      : !EMAIL_PATTERN.test(email.trim())
        ? t('supportForm.invalidEmail')
        : undefined,
    message: !message.trim()
      ? t('supportForm.required')
      : message.trim().length < MESSAGE_MIN
        ? t('supportForm.tooShort', { count: MESSAGE_MIN })
        : undefined,
  }
  const valid = Object.values(errors).every((error) => !error)
  const show = (error?: string) => (touched ? error : undefined)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (!valid || send.isPending) return
    const address = email.trim()
    send.mutate(
      { name: name.trim(), email: address, message: message.trim(), language, website },
      {
        onSuccess: () => {
          setSentTo(address)
          setMessage('')
          setTouched(false)
        },
      },
    )
  }

  const sendError =
    send.error instanceof ApiError && send.error.status === 429
      ? t('supportForm.tooMany')
      : t('supportForm.failed')

  return (
    <section className={styles.card} aria-labelledby="support-form-title">
      <h2 id="support-form-title" className={styles.title}>
        {t('supportForm.title')}
      </h2>
      <p className={styles.lead}>{t('supportForm.lead')}</p>

      {sentTo ? (
        <div className={styles.success} role="status">
          <p>{t('supportForm.sent', { email: sentTo })}</p>
          <Button variant="secondary" size="sm" onClick={() => setSentTo(null)}>
            {t('supportForm.another')}
          </Button>
        </div>
      ) : (
        <form className={styles.form} onSubmit={submit} noValidate>
          <div className={styles.row}>
            <Field label={t('supportForm.name')} error={show(errors.name)}>
              {(id) => (
                <TextInput
                  id={id}
                  value={name}
                  maxLength={NAME_MAX}
                  autoComplete="name"
                  onChange={(event) => setName(event.target.value)}
                />
              )}
            </Field>
            <Field label={t('supportForm.email')} error={show(errors.email)}>
              {(id) => (
                <TextInput
                  id={id}
                  type="email"
                  value={email}
                  maxLength={EMAIL_MAX}
                  autoComplete="email"
                  onChange={(event) => setEmail(event.target.value)}
                />
              )}
            </Field>
          </div>

          <Field
            label={t('supportForm.message')}
            error={show(errors.message)}
            hint={t('supportForm.messageHint')}
          >
            {(id) => (
              <TextArea
                id={id}
                rows={7}
                value={message}
                maxLength={MESSAGE_MAX}
                onChange={(event) => setMessage(event.target.value)}
              />
            )}
          </Field>

          {/* Hidden from people, bots tend to fill it in */}
          <div className={styles.trap} aria-hidden="true">
            <label>
              Website
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
              />
            </label>
          </div>

          {send.isError && (
            <p className={styles.error} role="alert">
              {sendError}
            </p>
          )}

          <div className={styles.actions}>
            <Button type="submit" disabled={send.isPending}>
              {send.isPending ? t('supportForm.sending') : t('supportForm.send')}
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}
