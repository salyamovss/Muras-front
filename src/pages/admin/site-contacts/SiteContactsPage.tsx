import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { RequireAuth } from '@/features/auth/components/RequireAuth'
import { useContactsSettings, useUpdateContactsSettings } from '@/features/site-contacts/queries'
import type { SiteContacts } from '@/features/site-contacts/types'
import { useTranslateTexts, useTranslationAvailability } from '@/features/translation/queries'
import { ApiError } from '@/shared/api/http'
import { routes } from '@/shared/config/routes'
import { UI_LANGUAGES, type UiLanguage } from '@/shared/i18n'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { Button, ErrorState, Field, Panel, TextInput } from '@/shared/ui'
import { AdminPageHeader } from '../AdminPageHeader'
import styles from './SiteContactsPage.module.css'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// Откуда переводить адрес, если заполнено несколько языков
const SOURCE_ORDER: UiLanguage[] = ['ru', 'ky', 'en']

function SiteContactsPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('admin.siteContacts.title'))
  const settings = useContactsSettings()

  return (
    <>
      <AdminPageHeader
        title={t('admin.siteContacts.title')}
        lead={t('admin.siteContacts.lead')}
        actions={
          <a href={routes.contacts} target="_blank" rel="noreferrer">
            {t('admin.siteContacts.open')}
          </a>
        }
      />
      <Panel>
        {settings.isError ? (
          <ErrorState error={settings.error} onRetry={() => void settings.refetch()} />
        ) : settings.isPending ? (
          <p className={styles.muted}>{t('admin.common.loading')}</p>
        ) : (
          <ContactsForm initial={settings.data} />
        )}
      </Panel>
    </>
  )
}

function ContactsForm({ initial }: { initial: SiteContacts }) {
  const { t } = useTranslation()
  const update = useUpdateContactsSettings()
  const translate = useTranslateTexts()
  const translation = useTranslationAvailability()
  const [email, setEmail] = useState(initial.email ?? '')
  const [phone, setPhone] = useState(initial.phone ?? '')
  const [address, setAddress] = useState<Record<UiLanguage, string>>({
    ky: initial.address.ky ?? '',
    ru: initial.address.ru ?? '',
    en: initial.address.en ?? '',
  })
  const [translateMessage, setTranslateMessage] = useState<string | null>(null)

  const trimmedEmail = email.trim()
  const invalidEmail = trimmedEmail !== '' && !EMAIL_PATTERN.test(trimmedEmail)
  const source = SOURCE_ORDER.find((code) => address[code].trim())
  const missing = UI_LANGUAGES.filter((code) => !address[code].trim())

  const changed = () => {
    update.reset()
    setTranslateMessage(null)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (invalidEmail) return
    update.mutate({
      email: trimmedEmail || null,
      phone: phone.trim() || null,
      address: {
        ky: address.ky.trim() || null,
        ru: address.ru.trim() || null,
        en: address.en.trim() || null,
      },
    })
  }

  const translateAddress = async () => {
    if (!source || missing.length === 0) return
    try {
      const result = await translate.mutateAsync({
        sourceLanguage: source,
        targetLanguages: missing,
        texts: { address: address[source].trim() },
      })
      setAddress((current) => {
        const next = { ...current }
        for (const code of missing) {
          const text = result.translations[code]?.address
          if (text && !next[code].trim()) next[code] = text
        }
        return next
      })
      setTranslateMessage(t('admin.siteContacts.translated'))
    } catch (error) {
      setTranslateMessage(
        error instanceof ApiError && error.code === 'TRANSLATION_UNAVAILABLE'
          ? t('admin.translate.unavailable')
          : t('admin.translate.failed'),
      )
    }
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <div className={styles.row}>
        <Field
          label={t('admin.siteContacts.email')}
          hint={t('admin.siteContacts.emailHint')}
          error={invalidEmail ? t('admin.messages.support.invalid') : undefined}
        >
          {(id) => (
            <TextInput
              id={id}
              type="email"
              value={email}
              maxLength={254}
              placeholder="info@muras.kg"
              onChange={(event) => {
                setEmail(event.target.value)
                changed()
              }}
            />
          )}
        </Field>
        <Field label={t('admin.siteContacts.phone')}>
          {(id) => (
            <TextInput
              id={id}
              type="tel"
              value={phone}
              maxLength={50}
              placeholder="+996 555 000 000"
              onChange={(event) => {
                setPhone(event.target.value)
                changed()
              }}
            />
          )}
        </Field>
      </div>

      <fieldset className={styles.address}>
        <legend className={styles.legend}>{t('admin.siteContacts.address')}</legend>
        {UI_LANGUAGES.map((code) => (
          <Field key={code} label={t(`languages.${code}`)}>
            {(id) => (
              <TextInput
                id={id}
                value={address[code]}
                maxLength={500}
                onChange={(event) => {
                  const text = event.target.value
                  setAddress((current) => ({ ...current, [code]: text }))
                  changed()
                }}
              />
            )}
          </Field>
        ))}
        {translation === 'enabled' && source && missing.length > 0 && (
          <div>
            <Button
              variant="secondary"
              size="sm"
              disabled={translate.isPending}
              onClick={() => void translateAddress()}
            >
              {translate.isPending
                ? t('admin.translate.running')
                : t('admin.siteContacts.translate')}
            </Button>
          </div>
        )}
        {translateMessage && <p className={styles.muted}>{translateMessage}</p>}
      </fieldset>

      <p className={styles.muted}>{t('admin.siteContacts.emptyHint')}</p>

      {update.isError && (
        <p className={styles.error} role="alert">
          {update.error.message}
        </p>
      )}

      <div className={styles.actions}>
        {update.isSuccess && <span className={styles.saved}>{t('admin.siteContacts.saved')}</span>}
        <Button type="submit" disabled={update.isPending || invalidEmail}>
          {t('admin.common.save')}
        </Button>
      </div>
    </form>
  )
}

export default function SiteContactsRoute() {
  return <RequireAuth roles={['SUPERADMIN']}>{() => <SiteContactsPage />}</RequireAuth>
}
