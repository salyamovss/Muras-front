import { useEffect, useRef, useState, type ChangeEvent } from 'react'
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
import { TopicRequestModal } from './components/TopicRequestModal'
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
  hasTextToTranslate,
  hasTitle,
  isMainLanguage,
  mainSource,
  missingFields,
  missingForSubmit,
  type TranslationField,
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

const FIELD_LABELS: Record<string, string> = {
  authorName: 'author',
  placeOfOrigin: 'place',
}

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
  const [showErrors, setShowErrors] = useState(false)
  const [topicName, setTopicName] = useState<string | null>(null)
  const [requestedTopics, setRequestedTopics] = useState<string[]>(
    location.state?.requestedTopics ?? [],
  )
  const requestedNote = useRef<HTMLParagraphElement>(null)
  const [tab, setTab] = useState<ContentLanguage | null>(null)

  const translationAvailability = useTranslationAvailability()
  const translate = useTranslateTexts()
  const [translateState, setTranslateState] = useState<TranslateState>({ kind: 'idle' })

  const save = useSaveMaterial()
  const action = useMaterialAction()
  const { data: countries } = useCountries()
  const countryName = useCountryName()
  const { data: categories } = useCategories({ fresh: true })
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

  const setPlace = (point: PlacePoint | null, names: Partial<Record<string, string>>) =>
    setValues((current) => {
      const translations = { ...current.translations }
      for (const code of CONTENT_LANGUAGES) {
        const name = names[code]
        if (name) translations[code] = { ...translations[code], placeOfOrigin: name }
      }
      const originalName = names[current.originalLanguageCode]
      return {
        ...current,
        placeLatitude: point?.lat ?? null,
        placeLongitude: point?.lng ?? null,
        translations,
        original:
          originalName && !isMainLanguage(current.originalLanguageCode)
            ? { ...current.original, placeOfOrigin: originalName }
            : current.original,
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
    if (error.params.reason === 'UNSUPPORTED_LANGUAGE')
      return t('admin.translate.unsupportedLanguage', { code: values.originalLanguageCode })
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
  const fillMissingLanguages = async (current: MaterialFormValues, quiet = false) => {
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
      if (!quiet) setNotice({ kind: 'error', text: translationError(error) })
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
    // a draft is saved even when the translation service fails: the text must not be lost
    const filled = await fillMissingLanguages(values, true)
    const saved = await persist(filled?.values ?? values)
    if (!saved) return
    setNotice({
      kind: 'ok',
      text: filled ? t('admin.form.saved') : t('admin.form.savedWithoutTranslation'),
    })
    if (!material)
      navigate(adminPaths.editMaterial(saved.id), { replace: true, state: location.state })
    // the superadmin edits someone else's material on the way to publishing it
    else if (reviewerEdit)
      navigate(adminPaths.material(saved.id), { state: { ...location.state, saved: true } })
  }

  const missingLabels = (keys: string[]) =>
    keys
      .map((key) =>
        key.startsWith('lang.')
          ? t('admin.form.version', { language: t(`languages.${key.slice(5)}`) })
          : t(`admin.form.${FIELD_LABELS[key] ?? key}`),
      )
      .join(', ')

  const showMissing = (keys: string[]) => {
    setShowErrors(true)
    if (keys.some((key) => key.startsWith('lang.'))) {
      setOthersOpen(true)
      setTab(keys.find((key) => key.startsWith('lang.'))!.slice(5) as ContentLanguage)
    }
    setNotice({ kind: 'error', text: t('admin.form.missing', { fields: missingLabels(keys) }) })
    // the admin sees the first empty field, not only the message at the bottom
    window.requestAnimationFrame(() =>
      document
        .querySelector('[aria-invalid="true"], [data-invalid="true"]')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
    )
  }

  // The superadmin checks the translation, so the admin sends right away
  const handleSubmit = async () => {
    setNotice(null)
    const early = missingForSubmit(values, files).filter((key) => !key.startsWith('lang.'))
    if (early.length > 0) {
      showMissing(early)
      return
    }
    const filled = await fillMissingLanguages(values)
    if (!filled) return
    const missing = missingForSubmit(filled.values, files)
    if (missing.length > 0) {
      showMissing(missing)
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

  const materialForRequest = async () => {
    if (material || !hasTitle(mainTexts)) return materialId
    return (await persist())?.id
  }

  const topicSent = (name: string, savedId?: string) => {
    const topics = [...requestedTopics, name]
    setTopicName(null)
    setRequestedTopics(topics)
    // the answer in the bell opens this same address, so later unsaved text is not lost
    if (!material && savedId)
      navigate(adminPaths.editMaterial(savedId), {
        replace: true,
        state: { ...location.state, requestedTopics: topics },
      })
  }

  useEffect(() => {
    requestedNote.current?.scrollIntoView({ block: 'center' })
  }, [])

  const check = editable
    ? checkLanguage(`${mainTexts.title} ${mainTexts.description}`, values.originalLanguageCode)
    : ({ ok: true } as const)
  const suggestion =
    !check.ok && check.suggestion && languageOptions.includes(check.suggestion)
      ? check.suggestion
      : null

  // red marks appear after the first submit and go away as the admin fills the fields
  const missing = new Set(showErrors ? missingForSubmit(values, files) : [])
  const required = t('admin.form.required')
  const errorOf = (key: string) => (missing.has(key) ? required : undefined)

  const cards = otherLanguages.map((code) => ({
    key: code,
    label: t(`languages.${code}`),
    complete: missingFields(values.translations[code]).length === 0,
    invalid: missing.has(`lang.${code}`),
  }))

  const placeBind = bindText(main)('placeOfOrigin')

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

            <TextFields
              key={main}
              lang={values.originalLanguageCode}
              bind={bindText(main)}
              errorOf={errorOf}
            />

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
                <TextFields
                  key={currentTab}
                  lang={currentTab}
                  bind={bindText(currentTab)}
                  withPlace
                  errorOf={(field) =>
                    showErrors && !values.translations[currentTab][field].trim()
                      ? required
                      : undefined
                  }
                />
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
            <div data-invalid={missing.has('categories') || undefined}>
              <p className={cx(styles.legend, missing.has('categories') && styles.legendError)}>
                {t('admin.form.categories')} *
              </p>
              <CategoryPicker
                categories={categories ?? []}
                value={values.categoryIds}
                disabled={!editable}
                onChange={(ids) => set('categoryIds', ids)}
                onRequest={user.role === 'ADMIN' ? setTopicName : undefined}
              />
              {requestedTopics.length > 0 && (
                <p ref={requestedNote} className={styles.requested} role="status">
                  {t('admin.topicRequest.sent', {
                    names: requestedTopics.map((name) => `«${name}»`).join(', '),
                  })}
                  {materialId ? ` ${t('admin.topicRequest.draftKept')}` : ''}
                </p>
              )}
              {missing.has('categories') && <p className={styles.fieldError}>{required}</p>}
              {topicName !== null && (
                <TopicRequestModal
                  initialName={topicName}
                  getMaterialId={materialForRequest}
                  onClose={() => setTopicName(null)}
                  onSent={topicSent}
                />
              )}
            </div>
            <div className={styles.grid}>
              <Field label={t('admin.form.country')} error={errorOf('country')}>
                {(fieldId) => (
                  <Select
                    id={fieldId}
                    value={values.countryId}
                    onChange={(event) => set('countryId', event.target.value)}
                    disabled={!editable}
                    aria-invalid={missing.has('country') || undefined}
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
              <Field
                label={t('admin.form.period')}
                hint={t('admin.form.periodHint')}
                error={errorOf('period')}
              >
                {(fieldId) => (
                  <TextInput
                    id={fieldId}
                    value={values.yearOrPeriod}
                    onChange={(event) => set('yearOrPeriod', event.target.value)}
                    disabled={!editable}
                    aria-invalid={missing.has('period') || undefined}
                  />
                )}
              </Field>
            </div>
            <div className={styles.place}>
              <Field
                label={t('admin.form.place')}
                hint={t('admin.form.placeHint')}
                error={errorOf('placeOfOrigin')}
              >
                {(fieldId) => (
                  <TextInput
                    id={fieldId}
                    lang={values.originalLanguageCode}
                    aria-invalid={missing.has('placeOfOrigin') || undefined}
                    {...placeBind}
                  />
                )}
              </Field>
              <PlacePicker
                value={
                  values.placeLatitude != null && values.placeLongitude != null
                    ? { lat: values.placeLatitude, lng: values.placeLongitude }
                    : null
                }
                extraLanguage={
                  isMainLanguage(values.originalLanguageCode)
                    ? undefined
                    : values.originalLanguageCode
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
          </div>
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
            mainError={errorOf('mainFile')}
            coverError={errorOf('cover')}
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
  withPlace?: boolean
  errorOf: (field: TranslationField) => string | undefined
  bind: (field: TextField) => {
    value: string
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
    disabled: boolean
  }
}

function TextFields({ lang, withPlace, errorOf, bind }: TextFieldsProps) {
  const { t } = useTranslation()
  const field = (name: TranslationField, label: string, hint?: string) => (
    <Field label={label} hint={hint} error={errorOf(name)}>
      {(id) =>
        name === 'description' ? (
          <TextArea
            id={id}
            rows={6}
            aria-invalid={Boolean(errorOf(name)) || undefined}
            {...bind(name)}
          />
        ) : (
          <TextInput id={id} aria-invalid={Boolean(errorOf(name)) || undefined} {...bind(name)} />
        )
      }
    </Field>
  )
  return (
    <div className={styles.stack} lang={lang}>
      {field('title', t('admin.form.title'))}
      {field('description', t('admin.form.description'))}
      <div className={styles.grid}>
        {field('authorName', t('admin.form.author'))}
        {withPlace ? field('placeOfOrigin', t('admin.form.place')) : null}
        {field('source', t('admin.form.source'))}
        {field('rightsHolder', t('admin.form.rightsHolder'))}
      </div>
      {field('keywords', t('admin.form.keywords'), t('admin.form.keywordsHint'))}
    </div>
  )
}
