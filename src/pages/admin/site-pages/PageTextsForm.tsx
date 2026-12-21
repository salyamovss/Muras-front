import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useSitePage, useUpdateSitePage } from '@/features/site-pages/queries'
import type { SitePageContent, SitePageKey, SitePageTexts } from '@/features/site-pages/types'
import { infoPages, supportPage } from '@/pages/info/content'
import { SUPPORT_BLOCKS, supportBlocksOf, type SupportBlock } from '@/pages/info/resolve'
import { UI_LANGUAGES, type UiLanguage } from '@/shared/i18n'
import { cx } from '@/shared/lib/cx'
import { Button, ErrorState, Field, Panel, TextArea, TextInput } from '@/shared/ui'
import styles from './SitePages.module.css'

interface FormSection {
  id: number
  title: string
  text: string
}

interface FormContent {
  title: string
  lead: string
  sections: FormSection[]
  blocks: Record<string, string>
}

type FormTexts = Record<UiLanguage, FormContent>

let nextId = 0
const section = (title: string, text: string): FormSection => ({ id: nextId++, title, text })

function defaultsOf(page: SitePageKey, language: UiLanguage): FormContent {
  if (page === 'support') {
    const content = supportPage[language]
    return {
      title: content.title,
      lead: content.lead,
      sections: [],
      blocks: supportBlocksOf(content),
    }
  }
  const content = infoPages[page][language]
  return {
    title: content.title,
    lead: content.lead,
    sections: content.sections.map((item) =>
      section(item.title ?? '', item.paragraphs.join('\n\n')),
    ),
    blocks: {},
  }
}

function formOf(page: SitePageKey, language: UiLanguage, stored: SitePageContent | null) {
  const defaults = defaultsOf(page, language)
  if (!stored) return defaults
  const blocks = { ...defaults.blocks }
  for (const name of Object.keys(blocks)) blocks[name] = stored.blocks[name] || blocks[name]
  return {
    title: stored.title || defaults.title,
    lead: stored.lead || defaults.lead,
    sections: stored.sections.map((item) => section(item.title ?? '', item.text ?? '')),
    blocks,
  }
}

function contentOf(form: FormContent): SitePageContent {
  const blocks: Record<string, string> = {}
  for (const [name, value] of Object.entries(form.blocks)) {
    if (value.trim()) blocks[name] = value.trim()
  }
  return {
    title: form.title.trim() || null,
    lead: form.lead.trim() || null,
    sections: form.sections
      .map((item) => ({ title: item.title.trim() || null, text: item.text.trim() || null }))
      .filter((item) => item.title || item.text),
    blocks,
  }
}

const same = (a: FormContent, b: FormContent) =>
  JSON.stringify(contentOf(a)) === JSON.stringify(contentOf(b))

export function PageTextsForm({ page }: { page: SitePageKey }) {
  const { t } = useTranslation()
  const texts = useSitePage(page)

  return (
    <Panel title={t('admin.sitePages.textTitle')}>
      {texts.isError ? (
        <ErrorState error={texts.error} onRetry={() => void texts.refetch()} />
      ) : texts.isPending ? (
        <p className={styles.muted}>{t('admin.common.loading')}</p>
      ) : (
        <TextsFields key={page} page={page} stored={texts.data} />
      )}
    </Panel>
  )
}

function TextsFields({ page, stored }: { page: SitePageKey; stored: SitePageTexts }) {
  const { t } = useTranslation()
  const update = useUpdateSitePage(page)
  const [language, setLanguage] = useState<UiLanguage>('ru')
  const [form, setForm] = useState<FormTexts>(() => ({
    ky: formOf(page, 'ky', stored.ky),
    ru: formOf(page, 'ru', stored.ru),
    en: formOf(page, 'en', stored.en),
  }))

  const current = form[language]
  const isDefault = same(current, defaultsOf(page, language))

  const change = (patch: Partial<FormContent>) => {
    update.reset()
    setForm((all) => ({ ...all, [language]: { ...all[language], ...patch } }))
  }

  const changeSection = (id: number, patch: Partial<FormSection>) =>
    change({
      sections: current.sections.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    })

  const moveSection = (index: number, shift: number) => {
    const sections = [...current.sections]
    const [item] = sections.splice(index, 1)
    sections.splice(index + shift, 0, item)
    change({ sections })
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const body = {} as SitePageTexts
    for (const code of UI_LANGUAGES) {
      body[code] = same(form[code], defaultsOf(page, code)) ? null : contentOf(form[code])
    }
    update.mutate(body)
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <p className={styles.muted}>{t('admin.sitePages.textLead')}</p>

      <div className={styles.languages} role="tablist">
        {UI_LANGUAGES.map((code) => (
          <button
            key={code}
            type="button"
            role="tab"
            aria-selected={code === language}
            className={cx(styles.language, code === language && styles.languageActive)}
            onClick={() => setLanguage(code)}
          >
            {t(`languages.${code}`)}
          </button>
        ))}
      </div>

      <Field label={t('admin.sitePages.title')}>
        {(id) => (
          <TextInput
            id={id}
            value={current.title}
            maxLength={300}
            onChange={(event) => change({ title: event.target.value })}
          />
        )}
      </Field>

      <Field label={t('admin.sitePages.lead')}>
        {(id) => (
          <TextArea
            id={id}
            rows={3}
            value={current.lead}
            maxLength={2000}
            onChange={(event) => change({ lead: event.target.value })}
          />
        )}
      </Field>

      {page === 'support' &&
        SUPPORT_BLOCKS.map((name: SupportBlock) => (
          <Field key={name} label={t(`admin.sitePages.blocks.${name}`)}>
            {(id) =>
              name.endsWith('Text') ? (
                <TextArea
                  id={id}
                  rows={3}
                  value={current.blocks[name] ?? ''}
                  maxLength={2000}
                  onChange={(event) =>
                    change({ blocks: { ...current.blocks, [name]: event.target.value } })
                  }
                />
              ) : (
                <TextInput
                  id={id}
                  value={current.blocks[name] ?? ''}
                  maxLength={2000}
                  onChange={(event) =>
                    change({ blocks: { ...current.blocks, [name]: event.target.value } })
                  }
                />
              )
            }
          </Field>
        ))}

      {(page === 'about' || page === 'terms') && (
        <div className={styles.sections}>
          <p className={styles.legend}>{t('admin.sitePages.sections')}</p>
          <p className={styles.muted}>{t('admin.sitePages.sectionsHint')}</p>
          {current.sections.map((item, index) => (
            <fieldset key={item.id} className={styles.section}>
              <legend className={styles.sectionNumber}>
                {t('admin.sitePages.section', { number: index + 1 })}
              </legend>
              <Field label={t('admin.sitePages.sectionTitle')}>
                {(id) => (
                  <TextInput
                    id={id}
                    value={item.title}
                    maxLength={300}
                    onChange={(event) => changeSection(item.id, { title: event.target.value })}
                  />
                )}
              </Field>
              <Field label={t('admin.sitePages.sectionText')}>
                {(id) => (
                  <TextArea
                    id={id}
                    rows={6}
                    value={item.text}
                    maxLength={10000}
                    onChange={(event) => changeSection(item.id, { text: event.target.value })}
                  />
                )}
              </Field>
              <div className={styles.sectionActions}>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={index === 0}
                  onClick={() => moveSection(index, -1)}
                >
                  {t('admin.sitePages.up')}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={index === current.sections.length - 1}
                  onClick={() => moveSection(index, 1)}
                >
                  {t('admin.sitePages.down')}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    change({ sections: current.sections.filter((other) => other.id !== item.id) })
                  }
                >
                  {t('admin.sitePages.remove')}
                </Button>
              </div>
            </fieldset>
          ))}
          <div>
            <Button
              variant="secondary"
              onClick={() => change({ sections: [...current.sections, section('', '')] })}
            >
              {t('admin.sitePages.add')}
            </Button>
          </div>
        </div>
      )}

      {update.isError && (
        <p className={styles.error} role="alert">
          {update.error.message}
        </p>
      )}

      <div className={styles.actions}>
        {update.isSuccess && <span className={styles.saved}>{t('admin.siteContacts.saved')}</span>}
        <Button
          variant="secondary"
          disabled={isDefault}
          onClick={() => change(defaultsOf(page, language))}
        >
          {t('admin.sitePages.reset')}
        </Button>
        <Button type="submit" disabled={update.isPending}>
          {t('admin.sitePages.save')}
        </Button>
      </div>
    </form>
  )
}
