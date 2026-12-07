import type { AdminMaterial, MaterialSaveRequest } from '@/features/admin-materials/types'
import type { AccessType, ContentLanguage, MaterialFile } from '@/features/materials/types'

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

export type TranslationField = (typeof TRANSLATION_FIELDS)[number]
export type TranslationValues = Record<TranslationField, string>

// The admin writes in one language: ky, ru, en or any original language. Text in ky/ru/en goes
// to that translation, text in another language to `original`.
export interface MaterialFormValues {
  translations: Record<ContentLanguage, TranslationValues>
  originalLanguageCode: string
  original: TranslationValues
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

export function emptyForm(countryId = '', languageCode = 'ky'): MaterialFormValues {
  return {
    translations: { ky: emptyTranslation(), ru: emptyTranslation(), en: emptyTranslation() },
    originalLanguageCode: languageCode,
    original: emptyTranslation(),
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
    original: {
      title: material.originalTitle ?? '',
      description: material.originalDescription ?? '',
      keywords: material.originalKeywords ?? '',
      authorName: material.originalAuthorName ?? '',
      placeOfOrigin: material.originalPlaceOfOrigin ?? '',
      source: material.originalSource ?? '',
      rightsHolder: material.originalRightsHolder ?? '',
    },
    yearOrPeriod: material.yearOrPeriod ?? '',
    placeLatitude: material.placeLatitude ?? null,
    placeLongitude: material.placeLongitude ?? null,
    accessType: material.accessType,
    categoryIds: material.categoryIds,
  }
}

const orNull = (value: string) => value.trim() || null

export const isMainLanguage = (code: string) => (CONTENT_LANGUAGES as string[]).includes(code)

export type TranslationSource = ContentLanguage | 'original'

// Where the text of the language the admin writes in is kept
export const mainSource = (values: MaterialFormValues): TranslationSource =>
  isMainLanguage(values.originalLanguageCode)
    ? (values.originalLanguageCode as ContentLanguage)
    : 'original'

export const textsOf = (values: MaterialFormValues, source: TranslationSource) =>
  source === 'original' ? values.original : values.translations[source]

function withTexts(
  values: MaterialFormValues,
  source: TranslationSource,
  texts: TranslationValues,
): MaterialFormValues {
  return source === 'original'
    ? { ...values, original: texts }
    : { ...values, translations: { ...values.translations, [source]: texts } }
}

export const setText = (
  values: MaterialFormValues,
  source: TranslationSource,
  field: TranslationField,
  text: string,
) => withTexts(values, source, { ...textsOf(values, source), [field]: text })

// The text stays on screen when the admin picks another language, so it moves with the choice
export function changeLanguage(values: MaterialFormValues, code: string): MaterialFormValues {
  const from = mainSource(values)
  const next = { ...values, originalLanguageCode: code }
  const to = mainSource(next)
  if (from === to) return next
  return withTexts(withTexts(next, to, textsOf(values, from)), from, emptyTranslation())
}

export function toSaveRequest(values: MaterialFormValues): MaterialSaveRequest {
  const original = isMainLanguage(values.originalLanguageCode)
    ? emptyTranslation()
    : values.original
  return {
    accessType: values.accessType,
    originalLanguageCode: values.originalLanguageCode,
    originalTitle: orNull(original.title),
    originalDescription: orNull(original.description),
    originalKeywords: orNull(original.keywords),
    originalAuthorName: orNull(original.authorName),
    originalPlaceOfOrigin: orNull(original.placeOfOrigin),
    originalSource: orNull(original.source),
    originalRightsHolder: orNull(original.rightsHolder),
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

export const missingFields = (values: TranslationValues) =>
  TRANSLATION_FIELDS.filter((field) => !values[field].trim())

// Mirrors the checks the backend runs on submit: every field is required. Keys are the field
// names of the language the admin writes in, `lang.xx` for an incomplete translation and the
// names of the common fields.
export function missingForSubmit(values: MaterialFormValues, files: MaterialFile[]) {
  const main = mainSource(values)
  const missing: string[] = [...missingFields(textsOf(values, main))]
  for (const code of CONTENT_LANGUAGES) {
    if (code !== main && missingFields(values.translations[code]).length > 0) {
      missing.push(`lang.${code}`)
    }
  }
  if (values.categoryIds.length === 0) missing.push('categories')
  if (!values.countryId) missing.push('country')
  if (!values.yearOrPeriod.trim()) missing.push('period')
  const primary = files.find((file) => file.fileRole === 'PRIMARY')
  if (!primary) missing.push('mainFile')
  // a photo is its own cover
  const coverNeeded = !primary?.contentType.startsWith('image/')
  if (primary && coverNeeded && !files.some((file) => file.fileRole === 'COVER'))
    missing.push('cover')
  return missing
}

export function titleFromFileName(name: string) {
  return name
    .replace(/\.[^.]+$/, '')
    .replace(/[_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function sourceTexts(values: MaterialFormValues, from: TranslationSource) {
  const texts = textsOf(values, from)
  return TRANSLATION_FIELDS.filter((field) => texts[field].trim()).map(
    (field) => [field, texts[field].trim()] as const,
  )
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

// The language the admin writes in, or the fullest ky/ru/en version for older materials
// that were filled in several languages by hand
export function bestTranslationSource(values: MaterialFormValues): TranslationSource | null {
  const main = mainSource(values)
  if (hasTextToTranslate(values, main)) return main
  let best: ContentLanguage | null = null
  let bestCount = 0
  for (const code of CONTENT_LANGUAGES) {
    const count = sourceTexts(values, code).length
    if (count > bestCount) {
      best = code
      bestCount = count
    }
  }
  return best
}
