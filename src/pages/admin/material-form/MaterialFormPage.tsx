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
import {
  applyTranslations,
  bestTranslationSource,
  CONTENT_LANGUAGES,
  emptyForm,
  formFromMaterial,
  hasTextToTranslate,
  isMainLanguage,
  isOriginalComplete,
  isTranslationComplete,
  missingForSubmit,
  toSaveRequest,
  TRANSLATION_FIELDS,
  translationPlan,
  type MaterialFormValues,
  type TranslationSource,
  type TranslationValues,
} from './materialForm'
import styles from './MaterialFormPage.module.css'

const FIELD_LABELS = {
  title: 'title',
  description: 'description',
  keywords: 'keywords',
  authorName: 'author',
  placeOfOrigin: 'place',
} as const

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
  const material = useAdminMaterial(id)
  const countries = useCountries()

  if (id && material.isError) return <ErrorState onRetry={() => void material.refetch()} />
  if ((id && material.isPending) || countries.isPending) {
    return <p className={styles.muted}>{t('admin.common.loading')}</p>
  }

  const defaultCountry = countries.data?.find((c) => c.defaultCountry)?.id ?? ''
  return (
    <MaterialForm
      key={material.data?.id ?? 'new'}
      material={material.data}
      initial={material.data ? formFromMaterial(material.data) : emptyForm(defaultCountry)}
    />
  )
}

interface MaterialFormProps {
  material?: AdminMaterial
  initial: MaterialFormValues
}

function MaterialForm({ material, initial }: MaterialFormProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const user = useOutletContext<User>()
  const language = useUiLanguage()
  const [values, setValues] = useState(initial)
  const [tab, setTab] = useState<string>(CONTENT_LANGUAGES.includes(language) ? language : 'ru')
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)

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
  const files = material?.files ?? []
  const busy = save.isPending || action.isPending || translate.isPending

  const set = <K extends keyof MaterialFormValues>(key: K, value: MaterialFormValues[K]) =>
    setValues((current) => ({ ...current, [key]: value }))

  const setTranslation =
    (code: (typeof CONTENT_LANGUAGES)[number], field: keyof TranslationValues) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setValues((current) => ({
        ...current,
        translations: {
          ...current.translations,
          [code]: { ...current.translations[code], [field]: event.target.value },
        },
      }))

  const bind = (
    key: 'originalTitle' | 'originalDescription' | 'yearOrPeriod' | 'source' | 'rightsHolder',
  ) => ({
    value: values[key],
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      set(key, event.target.value),
    disabled: !editable,
  })

  const setPlace = (
    point: PlacePoint | null,
    names: Partial<Record<(typeof CONTENT_LANGUAGES)[number], string>>,
  ) =>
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

  const runTranslation = async (from: TranslationSource, overwrite: boolean) => {
    if (!hasTextToTranslate(values, from)) {
      setTranslateState({ kind: 'empty' })
      return
    }
    const plan = translationPlan(values, from, overwrite)
    if (plan.targetLanguages.length === 0) {
      setTranslateState({ kind: 'confirm' })
      return
    }
    try {
      const result = await translate.mutateAsync(plan)
      setValues((current) => applyTranslations(current, result.translations, overwrite))
      setTranslateState({ kind: 'done', languages: plan.targetLanguages })
    } catch (error) {
      setTranslateState({ kind: 'error', message: translationError(error) })
    }
  }

  const translationError = (error: unknown) => {
    const body = error instanceof ApiError ? (error.body as { reason?: string } | null) : null
    if (body?.reason === 'NOT_CONFIGURED') return t('admin.translate.notConfigured')
    if (body?.reason) return t('admin.translate.failedWith', { reason: (error as Error).message })
    if (error instanceof ApiError && error.status === 404) return t('admin.translate.noBackend')
    return t('admin.translate.failed')
  }

  const unavailable =
    translationAvailability === 'notConfigured' || translationAvailability === 'noBackend'

  const translateBar = (from: TranslationSource) =>
    editable && translationAvailability !== 'loading' ? (
      <TranslateBar
        targets={CONTENT_LANGUAGES.filter((code) => code !== from)}
        state={
          unavailable
            ? { kind: 'error', message: t(`admin.translate.${translationAvailability}`) }
            : translateState
        }
        disabled={unavailable}
        busy={translate.isPending}
        onTranslate={(overwrite) => void runTranslation(from, overwrite)}
        onCancel={() => setTranslateState({ kind: 'idle' })}
      />
    ) : null

  const selectTab = (next: string) => {
    setTab(next)
    setTranslateState({ kind: 'idle' })
  }

  // Fills empty fields of the other languages before save or submit, so the admin does not have
  // to press "Translate" by hand. Returns the languages that got text, or null on failure.
  const fillMissingLanguages = async (current: MaterialFormValues) => {
    const from = bestTranslationSource(current)
    const nothing = { values: current, languages: [] as ContentLanguage[], problem: '' }
    if (!from) return nothing
    const plan = translationPlan(current, from, false)
    if (plan.targetLanguages.length === 0) return nothing
    if (translationAvailability !== 'enabled') {
      // nothing can be translated, say why instead of silently leaving the fields empty
      const reason = translationAvailability === 'loading' ? 'failed' : translationAvailability
      return { ...nothing, problem: t(`admin.translate.${reason}`) }
    }
    try {
      const result = await translate.mutateAsync(plan)
      const next = applyTranslations(current, result.translations, false)
      setValues((latest) => applyTranslations(latest, result.translations, false))
      return { values: next, languages: plan.targetLanguages, problem: '' }
    } catch (error) {
      setNotice({ kind: 'error', text: translationError(error) })
      return null
    }
  }

  const languageNames = (codes: ContentLanguage[]) =>
    codes.map((code) => t(`languages.${code}`)).join(', ')

  const persist = async (current: MaterialFormValues = values) => {
    const request = toSaveRequest(current)
    if (request.translations.length === 0) {
      setNotice({ kind: 'error', text: t('admin.form.needTitle') })
      return null
    }
    try {
      return await save.mutateAsync({ id: material?.id, body: request })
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
    let text = t('admin.form.saved')
    if (filled.problem) text = `${text}. ${filled.problem}`
    else if (filled.languages.length > 0) {
      text = t('admin.translate.savedWithTranslation', {
        languages: languageNames(filled.languages),
      })
    }
    setNotice({ kind: filled.problem ? 'error' : 'ok', text })
    if (!material)
      navigate(adminPaths.editMaterial(saved.id), { replace: true, state: location.state })
  }

  const missingLabels = (keys: string[]) =>
    keys
      .map((key) => {
        if (key.startsWith('version.')) {
          const code = key.slice(8) as ContentLanguage
          const empty = TRANSLATION_FIELDS.filter(
            (field) => !values.translations[code][field].trim(),
          )
          const version = t('admin.form.version', { language: t(`languages.${code}`) })
          return `${version} (${empty.map((field) => t(`admin.form.${FIELD_LABELS[field]}`)).join(', ')})`
        }
        return t(`admin.form.${key === 'original' ? 'original' : key}`)
      })
      .join(', ')

  const handleSubmit = async () => {
    setNotice(null)
    const hasPrimary = files.some((file) => file.fileRole === 'PRIMARY')
    const filled = await fillMissingLanguages(values)
    if (!filled) return
    if (filled.languages.length > 0) {
      // the admin reads the machine translation before it goes to the superadmin
      await persist(filled.values)
      setNotice({
        kind: 'ok',
        text: t('admin.translate.reviewBeforeSubmit', {
          languages: languageNames(filled.languages),
        }),
      })
      return
    }
    const missing = missingForSubmit(values, hasPrimary)
    if (missing.length > 0) {
      setNotice({
        kind: 'error',
        text: [filled.problem, t('admin.form.missing', { fields: missingLabels(missing) })]
          .filter(Boolean)
          .join(' '),
      })
      return
    }
    const saved = await persist()
    if (!saved) return
    try {
      await action.mutateAsync({ type: 'submit', id: saved.id })
      navigate(adminPaths.material(saved.id), { state: location.state })
    } catch (error) {
      setNotice({ kind: 'error', text: (error as Error).message || t('admin.common.error') })
    }
  }

  const originalLanguageOptions = (originalLanguages ?? []).map((item) => ({
    code: item.code,
    name: pickName(item.names, language, item.code),
  }))

  const cards = [
    ...CONTENT_LANGUAGES.map((code) => ({
      key: code,
      label: t(`languages.${code}`),
      complete: isTranslationComplete(values.translations[code]),
    })),
    {
      key: 'original',
      label: t('admin.form.original'),
      complete: isOriginalComplete(values),
      note: isMainLanguage(values.originalLanguageCode)
        ? t('admin.form.originalNotNeeded')
        : undefined,
    },
  ]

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

      <VersionCards cards={cards} current={tab} onSelect={selectTab} />

      <div className={styles.sections}>
        {tab === 'original' ? (
          <Panel tone="warm" title={t('admin.form.original')}>
            <div className={styles.grid}>
              <Field label={t('admin.form.originalLanguage')}>
                {(fieldId) => (
                  <Select
                    id={fieldId}
                    value={values.originalLanguageCode}
                    onChange={(event) => set('originalLanguageCode', event.target.value)}
                    disabled={!editable}
                  >
                    {originalLanguageOptions.map((item) => (
                      <option key={item.code} value={item.code}>
                        {item.name}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            </div>
            {isMainLanguage(values.originalLanguageCode) ? (
              <p className={styles.muted}>
                {t('admin.form.originalMain', {
                  language: t(`languages.${values.originalLanguageCode}`),
                })}
              </p>
            ) : (
              <div className={cx(styles.stack, styles.spaced)}>
                {translateBar('original')}
                <Field label={t('admin.form.title')}>
                  {(fieldId) => <TextInput id={fieldId} {...bind('originalTitle')} />}
                </Field>
                <Field label={t('admin.form.description')}>
                  {(fieldId) => <TextArea id={fieldId} rows={6} {...bind('originalDescription')} />}
                </Field>
              </div>
            )}
            <p className={styles.footnote}>{t('admin.form.requestLanguage')}</p>
          </Panel>
        ) : (
          <TranslationPanel
            code={tab as (typeof CONTENT_LANGUAGES)[number]}
            values={values.translations[tab as (typeof CONTENT_LANGUAGES)[number]]}
            onChange={setTranslation}
            disabled={!editable}
            toolbar={translateBar(tab as (typeof CONTENT_LANGUAGES)[number])}
          />
        )}

        <Panel tone="warm" title={t('admin.form.general')}>
          <div className={styles.grid}>
            <Field label={t('admin.form.country')}>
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
            <Field label={t('admin.form.period')} hint={t('admin.form.periodHint')}>
              {(fieldId) => <TextInput id={fieldId} {...bind('yearOrPeriod')} />}
            </Field>
          </div>
          <div className={styles.block}>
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
          <div className={styles.block}>
            <p className={styles.legend}>{t('admin.form.categories')}</p>
            <CategoryPicker
              categories={categories ?? []}
              value={values.categoryIds}
              disabled={!editable}
              onChange={(ids) => set('categoryIds', ids)}
            />
          </div>
        </Panel>

        <Panel tone="warm" title={t('admin.form.files')}>
          {material ? (
            <FilesSection
              materialId={material.id}
              files={files}
              typeCode={material.materialTypeCode}
              disabled={!editable}
            />
          ) : (
            <p className={styles.muted}>{t('admin.form.filesSaveFirst')}</p>
          )}
          <div className={cx(styles.grid, styles.spaced)}>
            <Field label={t('admin.form.source')}>
              {(fieldId) => <TextInput id={fieldId} {...bind('source')} />}
            </Field>
            <Field label={t('admin.form.rightsHolder')}>
              {(fieldId) => <TextInput id={fieldId} {...bind('rightsHolder')} />}
            </Field>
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
                  {access === 'OPEN_ACCESS' ? t('admin.form.openAccess') : t('admin.form.readOnly')}
                </strong>
              </label>
            ))}
          </fieldset>
        </Panel>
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
                <Button disabled={busy || !material} onClick={() => void handleSubmit()}>
                  {t('admin.form.submit')}
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}

interface TranslationPanelProps {
  code: (typeof CONTENT_LANGUAGES)[number]
  values: TranslationValues
  disabled: boolean
  toolbar?: ReactNode
  onChange: (
    code: (typeof CONTENT_LANGUAGES)[number],
    field: keyof TranslationValues,
  ) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
}

function TranslationPanel({ code, values, disabled, toolbar, onChange }: TranslationPanelProps) {
  const { t } = useTranslation()
  return (
    <Panel tone="warm" title={t('admin.form.version', { language: t(`languages.${code}`) })}>
      {toolbar}
      <div className={styles.stack} lang={code}>
        <Field label={t('admin.form.title')}>
          {(id) => (
            <TextInput
              id={id}
              value={values.title}
              onChange={onChange(code, 'title')}
              disabled={disabled}
            />
          )}
        </Field>
        <Field label={t('admin.form.description')}>
          {(id) => (
            <TextArea
              id={id}
              rows={6}
              value={values.description}
              onChange={onChange(code, 'description')}
              disabled={disabled}
            />
          )}
        </Field>
        <Field label={t('admin.form.keywords')} hint={t('admin.form.keywordsHint')}>
          {(id) => (
            <TextInput
              id={id}
              value={values.keywords}
              onChange={onChange(code, 'keywords')}
              disabled={disabled}
            />
          )}
        </Field>
        <div className={styles.grid}>
          <Field label={t('admin.form.author')}>
            {(id) => (
              <TextInput
                id={id}
                value={values.authorName}
                onChange={onChange(code, 'authorName')}
                disabled={disabled}
              />
            )}
          </Field>
          <Field label={t('admin.form.place')}>
            {(id) => (
              <TextInput
                id={id}
                value={values.placeOfOrigin}
                onChange={onChange(code, 'placeOfOrigin')}
                disabled={disabled}
              />
            )}
          </Field>
        </div>
      </div>
    </Panel>
  )
}
