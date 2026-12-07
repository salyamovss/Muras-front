import { useState, type ChangeEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate, useOutletContext, useParams } from 'react-router'
import { canOwnerEdit, canSuperadminEdit } from '@/features/admin-materials/lib'
import {
  useAdminMaterial,
  useMaterialAction,
  useSaveMaterial,
} from '@/features/admin-materials/queries'
import type { AdminMaterial } from '@/features/admin-materials/types'
import type { User } from '@/features/auth/types'
import { RequireAuth } from '@/features/auth/components/RequireAuth'
import { useCategories } from '@/features/categories/queries'
import { useCountries, useCountryName } from '@/features/countries/queries'
import { useOriginalLanguages } from '@/features/languages/queries'
import type { AccessType, ContentLanguage } from '@/features/materials/types'
import type { PlacePoint } from '@/features/places/geocode'
import { useTranslateTexts, useTranslationAvailability } from '@/features/translation/queries'
import { ApiError } from '@/shared/api/http'
import { adminPaths } from '@/layouts/AdminLayout/adminNav'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { cx } from '@/shared/lib/cx'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { pickName } from '@/shared/lib/translations'
import { Button, ErrorState, Field, Panel, Select, TextArea, TextInput } from '@/shared/ui'
import { AdminPageHeader } from '../AdminPageHeader'
import { RemarksPanel } from '../material-detail/RemarksPanel'
import { FilesSection } from './components/FilesSection'
import { CategoryPicker } from './components/CategoryPicker'
import { PlacePicker } from './components/PlacePicker'
import { TranslateBar, type TranslateState } from './components/TranslateBar'
import { VersionCards } from './components/VersionCards'
import { checkLanguage } from './languageCheck'
import {
  applyTranslations,
  bestTranslationSource,
  changeLanguage,
  CONTENT_LANGUAGES,
  emptyForm,
  formFromMaterial,
  hasOptionalText,
  hasTextToTranslate,
  hasTitle,
  isMainLanguage,
  mainSource,
  missingForSubmit,
  setText,
  textsOf,
  titleFromFileName,
  toSaveRequest,
  translationPlan,
  type MaterialFormValues,
  type TranslationSource,
  type TranslationValues,
} from './materialForm'
import styles from './MaterialFormPage.module.css'

export default function MaterialFormPage() {
  const { id } = useParams()
  return (
    <RequireAuth roles={id ? undefined : ['ADMIN']} permission="MATERIAL_EDIT">
      {() => <MaterialFormLoader />}
    </RequireAuth>
  )
}

function MaterialFormLoader() {
  const { id } = useParams()
  const { t } = useTranslation()
  const language = useUiLanguage()
  const material = useAdminMaterial(id)
  const countries = useCountries()

  if (id && material.isError)
    return <ErrorState error={material.error} onRetry={() => void material.refetch()} />
  if ((id && material.isPending) || countries.isPending) {
    return <p className={styles.muted}>{t('admin.common.loading')}</p>
  }

  const defaultCountry = countries.data?.find((c) => c.defaultCountry)?.id ?? ''
  return (
    <MaterialForm
      key={material.data?.id ?? 'new'}
      material={material.data}
      initial={
        material.data
          ? formFromMaterial(material.data)
          : emptyForm(defaultCountry, isMainLanguage(language) ? language : 'ky')
      }
    />
  )
}

interface MaterialFormProps {
  material?: AdminMaterial
  initial: MaterialFormValues
}

type TextField = keyof TranslationValues

function MaterialForm({ material, initial }: MaterialFormProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const user = useOutletContext<User>()
  const language = useUiLanguage()
  const [values, setValues] = useState(initial)
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  // a new material is saved as a draft as soon as the first file is picked
  const [createdId, setCreatedId] = useState<string>()
  const created = useAdminMaterial(material ? undefined : createdId)
  const materialId = material?.id ?? createdId

  const [othersOpen, setOthersOpen] = useState(false)
  const [tab, setTab] = useState<ContentLanguage | null>(null)

  const translationAvailability = useTranslationAvailability()
  const translate = useTranslateTexts()
  const [translateState, setTranslateState] = useState<TranslateState>({ kind: 'idle' })

  const save = useSaveMaterial()
  const action = useMaterialAction()
  const { data: countries } = useCountries()
  const countryName = useCountryName()
  const { data: categories } = useCategories()
  const { data: originalLanguages } = useOriginalLanguages()

  const title = material ? t('admin.form.editTitle') : t('admin.form.createTitle')
  useDocumentTitle(title)

  const reviewerEdit = Boolean(
    material && user.role === 'SUPERADMIN' && canSuperadminEdit(material),
  )
  const editable = !material || canOwnerEdit(material) || reviewerEdit
  const files = (material ?? created.data)?.files ?? []
  const typeCode = (material ?? created.data)?.materialTypeCode ?? null
  const busy = save.isPending || action.isPending || translate.isPending

  const main = mainSource(values)
  const mainTexts = textsOf(values, main)
  const otherLanguages = CONTENT_LANGUAGES.filter((code) => code !== main)
  const currentTab = tab && otherLanguages.includes(tab) ? tab : otherLanguages[0]

  const set = <K extends keyof MaterialFormValues>(key: K, value: MaterialFormValues[K]) =>
    setValues((current) => ({ ...current, [key]: value }))

  const bindText = (source: TranslationSource) => (field: TextField) => ({
    value: textsOf(values, source)[field],
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const text = event.target.value
      setValues((current) => setText(current, source, field, text))
    },
    disabled: !editable,
  })

  const setPlace = (point: PlacePoint | null, names: Partial<Record<ContentLanguage, string>>) =>
    setValues((current) => {
      const translations = { ...current.translations }
      for (const code of CONTENT_LANGUAGES) {
        const name = names[code]
        if (name) translations[code] = { ...translations[code], placeOfOrigin: name }
      }
      return {
        ...current,
        placeLatitude: point?.lat ?? null,
        placeLongitude: point?.lng ?? null,
        translations,
      }
    })

  const languageName = (code: string) => {
    const item = originalLanguages?.find((entry) => entry.code === code)
    if (item) return pickName(item.names, language, code)
    return isMainLanguage(code) ? t(`languages.${code}`) : code
  }

  const languageOptions = [
    ...CONTENT_LANGUAGES,
    ...(originalLanguages ?? []).map((item) => item.code).filter((code) => !isMainLanguage(code)),
  ]

  const translationError = (error: unknown) => {
    if (!(error instanceof ApiError)) return t('admin.translate.failed')
    if (error.code === 'ENDPOINT_NOT_FOUND') return t('admin.translate.noBackend')
    if (error.code !== 'TRANSLATION_UNAVAILABLE') return error.message
    if (error.params.reason === 'NOT_CONFIGURED') return t('admin.translate.notConfigured')
    if (error.params.reason === 'REJECTED') return t('admin.translate.rejected')
    return t('admin.translate.unavailable')
  }

  const runTranslation = async (current: MaterialFormValues, overwrite: boolean) => {
    const from = mainSource(current)
    if (!hasTextToTranslate(current, from)) {
      setTranslateState({ kind: 'empty' })
      return
    }
    const plan = translationPlan(current, from, overwrite)
    if (plan.targetLanguages.length === 0) {
      setTranslateState({ kind: 'confirm' })
      return
    }
    try {
      const result = await translate.mutateAsync(plan)
      setValues((latest) => applyTranslations(latest, result.translations, overwrite))
      setTranslateState({ kind: 'done', languages: plan.targetLanguages })
    } catch (error) {
      setTranslateState({ kind: 'error', message: translationError(error) })
    }
  }

  const unavailable =
    translationAvailability === 'notConfigured' || translationAvailability === 'noBackend'

  const openOthers = () => {
    setOthersOpen(true)
    setTranslateState({ kind: 'idle' })
    // the admin opens the other languages to read the translation, so it should already be there
    const from = mainSource(values)
    if (
      editable &&
      translationAvailability === 'enabled' &&
      hasTextToTranslate(values, from) &&
      translationPlan(values, from, false).targetLanguages.length > 0
    ) {
      void runTranslation(values, false)
    }
  }

  // Fills empty fields of the other languages before save or submit, so the admin writes in one
  // language only. Returns the languages that got text, or null on failure.
  const fillMissingLanguages = async (current: MaterialFormValues) => {
    const from = translationAvailability === 'enabled' ? bestTranslationSource(current) : null
    if (!from) return { values: current, languages: [] as ContentLanguage[] }
    const plan = translationPlan(current, from, false)
    if (plan.targetLanguages.length === 0) return { values: current, languages: [] }
    try {
      const result = await translate.mutateAsync(plan)
      const next = applyTranslations(current, result.translations, false)
      setValues((latest) => applyTranslations(latest, result.translations, false))
      return { values: next, languages: plan.targetLanguages }
    } catch (error) {
      setNotice({ kind: 'error', text: translationError(error) })
      return null
    }
  }

  const persist = async (current: MaterialFormValues = values) => {
    const request = toSaveRequest(current)
    if (request.translations.length === 0 && !request.originalTitle) {
      setNotice({ kind: 'error', text: t('admin.form.needTitle') })
      return null
    }
    try {
      const saved = await save.mutateAsync({ id: materialId, body: request })
      if (!materialId) setCreatedId(saved.id)
      return saved
    } catch (error) {
      setNotice({ kind: 'error', text: (error as Error).message || t('admin.common.error') })
      return null
    }
  }

  const handleSave = async () => {
    setNotice(null)
    const filled = await fillMissingLanguages(values)
    if (!filled) return
    const saved = await persist(filled.values)
    if (!saved) return
    setNotice({ kind: 'ok', text: t('admin.form.saved') })
    if (!material)
      navigate(adminPaths.editMaterial(saved.id), { replace: true, state: location.state })
    // the superadmin edits someone else's material on the way to publishing it
    else if (reviewerEdit)
      navigate(adminPaths.material(saved.id), { state: { ...location.state, saved: true } })
  }

  const missingLabels = (keys: string[]) =>
    keys
      .map((key) => {
        if (key === 'title') return t('admin.form.title')
        if (key.startsWith('title.')) {
          return t('admin.form.titleIn', { language: t(`languages.${key.slice(6)}`) })
        }
        return t(`admin.form.${key}`)
      })
      .join(', ')

  // The superadmin checks the translation, so the admin sends right away
  const handleSubmit = async () => {
    setNotice(null)
    const hasPrimary = files.some((file) => file.fileRole === 'PRIMARY')
    const early = missingForSubmit(values, hasPrimary).filter((key) => !key.startsWith('title.'))
    if (early.length > 0) {
      setNotice({ kind: 'error', text: t('admin.form.missing', { fields: missingLabels(early) }) })
      return
    }
    const filled = await fillMissingLanguages(values)
    if (!filled) return
    const missing = missingForSubmit(filled.values, hasPrimary)
    if (missing.length > 0) {
      setNotice({
        kind: 'error',
        text: t('admin.form.missing', { fields: missingLabels(missing) }),
      })
      return
    }
    const saved = await persist(filled.values)
    if (!saved) return
    try {
      await action.mutateAsync({ type: 'submit', id: saved.id })
      navigate(adminPaths.material(saved.id), { state: location.state })
    } catch (error) {
      setNotice({ kind: 'error', text: (error as Error).message || t('admin.common.error') })
    }
  }

  const ensureMaterial = async (firstFile: File) => {
    let current = values
    if (!hasTitle(mainTexts)) {
      current = setText(values, main, 'title', titleFromFileName(firstFile.name))
      setValues(current)
    }
    setNotice(null)
    const saved = await persist(current)
    if (!saved) return null
    setNotice({ kind: 'ok', text: t('admin.files.draftCreated') })
    return saved.id
  }

  const check = editable
    ? checkLanguage(`${mainTexts.title} ${mainTexts.description}`, values.originalLanguageCode)
    : ({ ok: true } as const)
  const suggestion =
    !check.ok && check.suggestion && languageOptions.includes(check.suggestion)
      ? check.suggestion
      : null

  const cards = otherLanguages.map((code) => ({
    key: code,
    label: t(`languages.${code}`),
    complete: hasTitle(values.translations[code]),
  }))

  return (
    <>
      <AdminPageHeader title={title}>
        <nav className={styles.breadcrumbs}>
          <Link to={adminPaths.myMaterials}>{t('admin.nav.myMaterials')}</Link>
          {material && (
            <>
              <span aria-hidden="true">/</span>
              <Link to={adminPaths.material(material.id)} state={location.state}>
                {t('admin.materials.view')}
              </Link>
            </>
          )}
        </nav>
      </AdminPageHeader>

      {!editable && material && (
        <p className={styles.alert}>
          {t('admin.form.readOnlyStatus', { status: t(`admin.status.${material.materialStatus}`) })}
        </p>
      )}

      {material?.materialStatus === 'REJECTED' && (
        <RemarksPanel material={material} editable={false} />
      )}

      <div className={styles.sections}>
        <Panel tone="warm" title={t('admin.form.stepText')}>
          <div className={styles.stack}>
            <Field label={t('admin.form.fillLanguage')} hint={t('admin.form.fillLanguageHint')}>
              {(fieldId) => (
                <Select
                  id={fieldId}
                  value={values.originalLanguageCode}
                  onChange={(event) => setValues(changeLanguage(values, event.target.value))}
                  disabled={!editable}
                  className={styles.languageSelect}
                >
                  {languageOptions.map((code) => (
                    <option key={code} value={code}>
                      {languageName(code)}
                    </option>
                  ))}
                </Select>
              )}
            </Field>

            <TextFields key={main} lang={values.originalLanguageCode} bind={bindText(main)} />

            {!check.ok && (
              <div className={styles.warning} role="status">
                <p>
                  {suggestion
                    ? t('admin.form.languageMismatch', {
                        found: languageName(suggestion),
                        chosen: languageName(values.originalLanguageCode),
                      })
                    : t('admin.form.languageMismatchUnknown', {
                        chosen: languageName(values.originalLanguageCode),
                      })}
                </p>
                {suggestion && (
                  <Button
                    variant="secondary"
                    onClick={() => setValues(changeLanguage(values, suggestion))}
                  >
                    {t('admin.form.switchLanguage', { language: languageName(suggestion) })}
                  </Button>
                )}
              </div>
            )}

            <p className={styles.footnote}>{t('admin.form.autoTranslateNote')}</p>

            {othersOpen ? (
              <div className={styles.others}>
                <div className={styles.othersHead}>
                  <h3>{t('admin.form.otherLanguages')}</h3>
                  <Button variant="ghost" onClick={() => setOthersOpen(false)}>
                    {t('admin.form.hideOtherLanguages')}
                  </Button>
                </div>
                {editable && translationAvailability !== 'loading' && (
                  <TranslateBar
                    targets={otherLanguages}
                    hint={t('admin.form.otherLanguagesHint')}
                    state={
                      unavailable
                        ? {
                            kind: 'error',
                            message: t(`admin.translate.${translationAvailability}`),
                          }
                        : translateState
                    }
                    disabled={unavailable}
                    busy={translate.isPending}
                    onTranslate={(overwrite) => void runTranslation(values, overwrite)}
                    onCancel={() => setTranslateState({ kind: 'idle' })}
                  />
                )}
                <VersionCards
                  cards={cards}
                  current={currentTab}
                  onSelect={(key) => setTab(key as ContentLanguage)}
                />
                <TextFields key={currentTab} lang={currentTab} bind={bindText(currentTab)} />
              </div>
            ) : (
              <div>
                <Button variant="secondary" onClick={openOthers}>
                  {t('admin.form.showOtherLanguages')}
                </Button>
              </div>
            )}
          </div>
        </Panel>

        <Panel tone="warm" title={t('admin.form.stepTheme')}>
          <div className={styles.stack}>
            <div>
              <p className={styles.legend}>{t('admin.form.categories')} *</p>
              <CategoryPicker
                categories={categories ?? []}
                value={values.categoryIds}
                disabled={!editable}
                onChange={(ids) => set('categoryIds', ids)}
              />
            </div>
            <Field label={`${t('admin.form.country')} *`}>
              {(fieldId) => (
                <Select
                  id={fieldId}
                  value={values.countryId}
                  onChange={(event) => set('countryId', event.target.value)}
                  disabled={!editable}
                >
                  <option value="">{t('admin.form.choose')}</option>
                  {countries?.map((country) => (
                    <option key={country.id} value={country.id}>
                      {countryName(country)}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          </div>
          <More
            title={t('admin.form.moreGeneral')}
            initiallyOpen={Boolean(
              values.yearOrPeriod ||
              values.placeLatitude != null ||
              values.accessType !== 'OPEN_ACCESS',
            )}
          >
            <Field label={t('admin.form.period')} hint={t('admin.form.periodHint')}>
              {(fieldId) => (
                <TextInput
                  id={fieldId}
                  value={values.yearOrPeriod}
                  onChange={(event) => set('yearOrPeriod', event.target.value)}
                  disabled={!editable}
                />
              )}
            </Field>
            <div>
              <p className={styles.legend}>{t('admin.place.label')}</p>
              <PlacePicker
                value={
                  values.placeLatitude != null && values.placeLongitude != null
                    ? { lat: values.placeLatitude, lng: values.placeLongitude }
                    : null
                }
                disabled={!editable}
                onChange={setPlace}
              />
            </div>
            <fieldset className={styles.access} disabled={!editable}>
              <legend>{t('admin.form.access')}</legend>
              {(['OPEN_ACCESS', 'READ_ONLY'] as AccessType[]).map((access) => (
                <label key={access} className={styles.radio}>
                  <input
                    type="radio"
                    name="access"
                    checked={values.accessType === access}
                    onChange={() => set('accessType', access)}
                  />
                  <strong>
                    {access === 'OPEN_ACCESS'
                      ? t('admin.form.openAccess')
                      : t('admin.form.readOnly')}
                  </strong>
                </label>
              ))}
            </fieldset>
          </More>
        </Panel>

        <Panel
          tone="warm"
          title={t('admin.form.stepFiles')}
          description={t('admin.form.stepFilesHint')}
        >
          <FilesSection
            materialId={materialId}
            files={files}
            typeCode={typeCode}
            disabled={!editable}
            ensureMaterial={ensureMaterial}
          />
        </Panel>
        <p className={styles.footnote}>{t('admin.form.requiredNote')}</p>
      </div>

      {editable && (
        <div className={styles.footer}>
          {notice ? (
            <p
              className={cx(styles.notice, notice.kind === 'error' && styles.noticeError)}
              role={notice.kind === 'error' ? 'alert' : 'status'}
            >
              {notice.text}
            </p>
          ) : (
            <span />
          )}
          <div className={styles.footerButtons}>
            {reviewerEdit ? (
              <Button disabled={busy} onClick={() => void handleSave()}>
                {t('admin.form.saveChanges')}
              </Button>
            ) : (
              <>
                <Button variant="secondary" disabled={busy} onClick={() => void handleSave()}>
                  {t('admin.form.saveDraft')}
                </Button>
                <Button disabled={busy} onClick={() => void handleSubmit()}>
                  {translate.isPending ? t('admin.form.translating') : t('admin.form.submit')}
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}

interface TextFieldsProps {
  lang: string
  bind: (field: TextField) => {
    value: string
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
    disabled: boolean
  }
}

function TextFields({ lang, bind }: TextFieldsProps) {
  const { t } = useTranslation()
  const optional: TranslationValues = {
    title: '',
    description: '',
    keywords: bind('keywords').value,
    authorName: bind('authorName').value,
    placeOfOrigin: bind('placeOfOrigin').value,
    source: bind('source').value,
    rightsHolder: bind('rightsHolder').value,
  }
  return (
    <div className={styles.stack} lang={lang}>
      <Field label={`${t('admin.form.title')} *`}>
        {(id) => <TextInput id={id} {...bind('title')} />}
      </Field>
      <Field label={t('admin.form.description')}>
        {(id) => <TextArea id={id} rows={6} {...bind('description')} />}
      </Field>
      <More title={t('admin.form.moreText')} initiallyOpen={hasOptionalText(optional)}>
        <div className={styles.grid}>
          <Field label={t('admin.form.author')}>
            {(id) => <TextInput id={id} {...bind('authorName')} />}
          </Field>
          <Field label={t('admin.form.place')}>
            {(id) => <TextInput id={id} {...bind('placeOfOrigin')} />}
          </Field>
          <Field label={t('admin.form.source')}>
            {(id) => <TextInput id={id} {...bind('source')} />}
          </Field>
          <Field label={t('admin.form.rightsHolder')}>
            {(id) => <TextInput id={id} {...bind('rightsHolder')} />}
          </Field>
        </div>
        <Field label={t('admin.form.keywords')} hint={t('admin.form.keywordsHint')}>
          {(id) => <TextInput id={id} {...bind('keywords')} />}
        </Field>
      </More>
    </div>
  )
}

function More({
  title,
  initiallyOpen,
  children,
}: {
  title: string
  initiallyOpen: boolean
  children: ReactNode
}) {
  const [open, setOpen] = useState(initiallyOpen)
  return (
    <details
      className={styles.more}
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>{title}</summary>
      <div className={styles.stack}>{children}</div>
    </details>
  )
}
