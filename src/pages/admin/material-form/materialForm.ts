import type { AdminMaterial, MaterialSaveRequest } from '@/features/admin-materials/types'
import type { AccessType, ContentLanguage } from '@/features/materials/types'

export const CONTENT_LANGUAGES: ContentLanguage[] = ['ky', 'ru', 'en']

export const TRANSLATION_FIELDS = [
  'title',
  'description',
  'keywords',
  'authorName',
  'placeOfOrigin',
  'source',
  'rightsHolder',
] as const

type TranslationField = (typeof TRANSLATION_FIELDS)[number]
export type TranslationValues = Record<TranslationField, string>

export interface MaterialFormValues {
  translations: Record<ContentLanguage, TranslationValues>
  originalLanguageCode: string
  originalTitle: string
  originalDescription: string
  countryId: string
  yearOrPeriod: string
  placeLatitude: number | null
  placeLongitude: number | null
  accessType: AccessType
  categoryIds: string[]
}

const emptyTranslation = (): TranslationValues => ({
  title: '',
  description: '',
  keywords: '',
  authorName: '',
  placeOfOrigin: '',
  source: '',
  rightsHolder: '',
})

export function emptyForm(countryId = ''): MaterialFormValues {
  return {
    translations: { ky: emptyTranslation(), ru: emptyTranslation(), en: emptyTranslation() },
    originalLanguageCode: 'ky',
    originalTitle: '',
    originalDescription: '',
    countryId,
    yearOrPeriod: '',
    placeLatitude: null,
    placeLongitude: null,
    accessType: 'OPEN_ACCESS',
    categoryIds: [],
  }
}

export function formFromMaterial(material: AdminMaterial): MaterialFormValues {
  const form = emptyForm(material.countryId ?? '')
  for (const translation of material.translations) {
    form.translations[translation.languageCode] = {
      title: translation.title ?? '',
      description: translation.description ?? '',
      keywords: translation.keywords ?? '',
      authorName: translation.authorName ?? '',
      placeOfOrigin: translation.placeOfOrigin ?? '',
      source: translation.source ?? '',
      rightsHolder: translation.rightsHolder ?? '',
    }
  }
  return {
    ...form,
    originalLanguageCode: material.originalLanguageCode,
    originalTitle: material.originalTitle ?? '',
    originalDescription: material.originalDescription ?? '',
    yearOrPeriod: material.yearOrPeriod ?? '',
    placeLatitude: material.placeLatitude ?? null,
    placeLongitude: material.placeLongitude ?? null,
    accessType: material.accessType,
    categoryIds: material.categoryIds,
  }
}

const orNull = (value: string) => value.trim() || null

export const isMainLanguage = (code: string) => (CONTENT_LANGUAGES as string[]).includes(code)

export function toSaveRequest(values: MaterialFormValues): MaterialSaveRequest {
  const hasOriginal = !isMainLanguage(values.originalLanguageCode)
  return {
    accessType: values.accessType,
    originalLanguageCode: values.originalLanguageCode,
    originalTitle: hasOriginal ? orNull(values.originalTitle) : null,
    originalDescription: hasOriginal ? orNull(values.originalDescription) : null,
    countryId: values.countryId || null,
    yearOrPeriod: orNull(values.yearOrPeriod),
    placeLatitude: values.placeLatitude,
    placeLongitude: values.placeLongitude,
    categoryIds: values.categoryIds,
    // The backend rejects a translation without a title, so half-started ones stay local
    translations: CONTENT_LANGUAGES.filter((code) => values.translations[code].title.trim()).map(
      (code) => {
        const t = values.translations[code]
        return {
          languageCode: code,
          title: t.title.trim(),
          description: orNull(t.description),
          keywords: orNull(t.keywords),
          authorName: orNull(t.authorName),
          placeOfOrigin: orNull(t.placeOfOrigin),
          source: orNull(t.source),
          rightsHolder: orNull(t.rightsHolder),
        }
      },
    ),
  }
}

export const hasTitle = (values: TranslationValues) => Boolean(values.title.trim())

export function isOriginalComplete(values: MaterialFormValues) {
  return isMainLanguage(values.originalLanguageCode) || Boolean(values.originalTitle.trim())
}

// Mirrors the checks the backend runs on submit: only titles, country, a theme and the main file
// are required, the rest of the fields are optional
export function missingForSubmit(values: MaterialFormValues, hasPrimaryFile: boolean) {
  const missing: string[] = []
  if (!hasPrimaryFile) missing.push('mainFile')
  for (const code of CONTENT_LANGUAGES) {
    if (!hasTitle(values.translations[code])) missing.push(`title.${code}`)
  }
  if (!isOriginalComplete(values)) missing.push('original')
  if (values.categoryIds.length === 0) missing.push('categories')
  if (!values.countryId) missing.push('country')
  return missing
}

export function hasOptionalText(values: TranslationValues) {
  return TRANSLATION_FIELDS.some(
    (field) => field !== 'title' && field !== 'description' && values[field].trim(),
  )
}

export function titleFromFileName(name: string) {
  return name
    .replace(/\.[^.]+$/, '')
    .replace(/[_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export type TranslationSource = ContentLanguage | 'original'

const ORIGINAL_FIELDS = ['title', 'description'] as const

function sourceTexts(values: MaterialFormValues, from: TranslationSource) {
  const texts: Partial<Record<TranslationField, string>> =
    from === 'original'
      ? { title: values.originalTitle, description: values.originalDescription }
      : values.translations[from]
  const fields = from === 'original' ? ORIGINAL_FIELDS : TRANSLATION_FIELDS
  return fields
    .filter((field) => texts[field]?.trim())
    .map((field) => [field, texts[field]!.trim()] as const)
}

export const hasTextToTranslate = (values: MaterialFormValues, from: TranslationSource) =>
  sourceTexts(values, from).length > 0

// What to send for a translation from `from`. Without overwrite only empty target fields
// are requested, so text the admin already corrected stays as is.
export function translationPlan(
  values: MaterialFormValues,
  from: TranslationSource,
  overwrite: boolean,
) {
  const texts = sourceTexts(values, from)
  const targets = CONTENT_LANGUAGES.filter((code) => code !== from)
  const needed = (code: ContentLanguage, field: TranslationField) =>
    overwrite || !values.translations[code][field].trim()

  const fields = texts.filter(([field]) => targets.some((code) => needed(code, field)))
  return {
    sourceLanguage: from === 'original' ? values.originalLanguageCode : from,
    targetLanguages: targets.filter((code) => fields.some(([field]) => needed(code, field))),
    texts: Object.fromEntries(fields) as Record<string, string>,
  }
}

export function applyTranslations(
  values: MaterialFormValues,
  result: Partial<Record<ContentLanguage, Record<string, string>>>,
  overwrite: boolean,
): MaterialFormValues {
  const translations = { ...values.translations }
  for (const code of CONTENT_LANGUAGES) {
    const translated = result[code]
    if (!translated) continue
    const next = { ...translations[code] }
    for (const field of TRANSLATION_FIELDS) {
      const text = translated[field]
      if (text && (overwrite || !next[field].trim())) next[field] = text
    }
    translations[code] = next
  }
  return { ...values, translations }
}

// The version to translate from when the admin did not pick one: the fullest ky/ru/en version,
// or the original when only it is filled in
export function bestTranslationSource(values: MaterialFormValues): TranslationSource | null {
  let best: ContentLanguage | null = null
  let bestCount = 0
  for (const code of CONTENT_LANGUAGES) {
    const count = sourceTexts(values, code).length
    if (count > bestCount) {
      best = code
      bestCount = count
    }
  }
  if (best) return best
  if (!isMainLanguage(values.originalLanguageCode) && hasTextToTranslate(values, 'original')) {
    return 'original'
  }
  return null
}
