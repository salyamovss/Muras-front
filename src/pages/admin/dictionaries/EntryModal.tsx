import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type {
  DictionaryEntry,
  DictionaryKind,
  DictionarySaveRequest,
} from '@/features/dictionaries/types'
import { KNOWN_LANGUAGES } from '@/features/languages/catalog'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { Button, Field, Modal, Select, TextArea, TextInput, Toggle } from '@/shared/ui'
import { CoverField } from './CoverField'
import styles from './DictionariesPage.module.css'

const LANGUAGES = ['ky', 'ru', 'en'] as const

const CODE_PATTERN: Record<DictionaryKind, RegExp> = {
  countries: /^[A-Z]{3}$/,
  categories: /^[a-z0-9]+(-[a-z0-9]+)*$/,
  languages: /^[a-z]{2,3}$/,
}

const normalizeCode = (kind: DictionaryKind, value: string) =>
  kind === 'countries' ? value.toUpperCase() : value.toLowerCase()

interface EntryModalProps {
  kind: DictionaryKind
  entry?: DictionaryEntry
  initialNames?: Partial<Record<string, string>>
  alwaysVisible?: boolean
  existingCodes?: string[]
  busy: boolean
  error: string | null
  onClose: () => void
  onSubmit: (body: DictionarySaveRequest) => void
}

export function EntryModal({
  kind,
  entry,
  initialNames,
  alwaysVisible,
  existingCodes = [],
  busy,
  error,
  onClose,
  onSubmit,
}: EntryModalProps) {
  const { t } = useTranslation()
  const uiLanguage = useUiLanguage()
  const [code, setCode] = useState(entry?.code ?? '')
  const [names, setNames] = useState(() =>
    Object.fromEntries(
      LANGUAGES.map((lang) => [lang, entry?.names[lang] ?? initialNames?.[lang] ?? '']),
    ),
  )
  const [descriptions, setDescriptions] = useState(() =>
    Object.fromEntries(LANGUAGES.map((lang) => [lang, entry?.descriptions?.[lang] ?? ''])),
  )
  const [visible, setVisible] = useState(entry?.visible ?? true)
  const [touched, setTouched] = useState(false)

  const isCategory = kind === 'categories'
  // a language is picked from the list: a typed code is easy to get wrong (kz instead of kk)
  const pickLanguage = kind === 'languages'
  const knownCode = KNOWN_LANGUAGES.some((known) => known.code === code)
  const languageChoices = KNOWN_LANGUAGES.filter(
    (known) => known.code === entry?.code || !existingCodes.includes(known.code),
  ).sort((a, b) => a.names[uiLanguage].localeCompare(b.names[uiLanguage], uiLanguage))

  const choose = (value: string) => {
    const known = KNOWN_LANGUAGES.find((item) => item.code === value)
    setCode(value)
    if (known) setNames({ ...known.names })
  }
  const codeError = !CODE_PATTERN[kind].test(code) ? t('admin.dictionaries.codeError') : undefined
  const nameError = (lang: string) => (!names[lang].trim() ? t('admin.common.required') : undefined)
  const valid = !codeError && LANGUAGES.every((lang) => !nameError(lang))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (!valid) return
    onSubmit({
      code,
      names: Object.fromEntries(LANGUAGES.map((lang) => [lang, names[lang].trim()])),
      descriptions: isCategory
        ? Object.fromEntries(LANGUAGES.map((lang) => [lang, descriptions[lang].trim()]))
        : undefined,
      visible,
    })
  }

  return (
    <Modal
      open
      title={
        entry
          ? t('admin.dictionaries.editTitle', { name: entry.names.ru || entry.code })
          : t(`admin.dictionaries.createTitle.${kind}`)
      }
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('admin.common.cancel')}
          </Button>
          <Button type="submit" form="entry-form" disabled={busy}>
            {t('admin.common.save')}
          </Button>
        </>
      }
    >
      <form id="entry-form" className={styles.form} onSubmit={submit} noValidate>
        {pickLanguage && (
          <Field
            label={t('admin.dictionaries.pickLanguage')}
            hint={
              !code
                ? undefined
                : knownCode
                  ? t('admin.dictionaries.pickedCode', { code })
                  : t('admin.dictionaries.unknownCodeHint', { code })
            }
            error={touched ? codeError && t('admin.dictionaries.pickLanguageError') : undefined}
          >
            {(id) => (
              <Select
                id={id}
                value={code}
                aria-invalid={touched && Boolean(codeError)}
                onChange={(event) => choose(event.target.value)}
              >
                <option value="">{t('admin.dictionaries.pickLanguagePlaceholder')}</option>
                {code && !knownCode && (
                  <option value={code} disabled>
                    {t('admin.dictionaries.unknownCode', { code })}
                  </option>
                )}
                {languageChoices.map((known) => (
                  <option key={known.code} value={known.code}>
                    {known.names[uiLanguage]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        )}
        {LANGUAGES.map((lang) => (
          <Field
            key={lang}
            label={t('admin.dictionaries.nameIn', { language: t(`languages.${lang}`) })}
            error={touched ? nameError(lang) : undefined}
          >
            {(id) => (
              <TextInput
                id={id}
                value={names[lang]}
                maxLength={250}
                aria-invalid={touched && Boolean(nameError(lang))}
                onChange={(event) => setNames({ ...names, [lang]: event.target.value })}
              />
            )}
          </Field>
        ))}
        {!pickLanguage && (
          <Field
            label={t(`admin.dictionaries.code.${kind}`)}
            hint={t(`admin.dictionaries.codeHint.${kind}`)}
            error={touched ? codeError : undefined}
          >
            {(id) => (
              <TextInput
                id={id}
                value={code}
                spellCheck={false}
                autoComplete="off"
                aria-invalid={touched && Boolean(codeError)}
                onChange={(event) => setCode(normalizeCode(kind, event.target.value.trim()))}
              />
            )}
          </Field>
        )}
        {isCategory &&
          LANGUAGES.map((lang) => (
            <Field
              key={lang}
              label={t('admin.dictionaries.descriptionIn', { language: t(`languages.${lang}`) })}
            >
              {(id) => (
                <TextArea
                  id={id}
                  rows={2}
                  className={styles.description}
                  value={descriptions[lang]}
                  maxLength={300}
                  onChange={(event) =>
                    setDescriptions({ ...descriptions, [lang]: event.target.value })
                  }
                />
              )}
            </Field>
          ))}
        {kind !== 'languages' && <CoverField kind={kind} entry={entry} />}
        <Toggle
          label={t('admin.dictionaries.visible')}
          checked={visible}
          disabled={alwaysVisible || entry?.isDefault}
          onChange={(event) => setVisible(event.target.checked)}
        />
        {error && <p className={styles.error}>{error}</p>}
      </form>
    </Modal>
  )
}
