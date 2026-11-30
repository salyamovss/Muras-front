import type { AdminMaterial, MaterialSaveRequest } from '@/features/admin-materials/types'
import type { AccessType, ContentLanguage } from '@/features/materials/types'

export const CONTENT_LANGUAGES: ContentLanguage[] = ['ky', 'ru', 'en']

export const TRANSLATION_FIELDS = [
  'title',
  'description',
  'keywords',
  'authorName',
  'placeOfOrigin',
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
  source: string
  rightsHolder: string
  accessType: AccessType
  categoryIds: string[]
}

const emptyTranslation = (): TranslationValues => ({
  title: '',
  description: '',
  keywords: '',
  authorName: '',
  placeOfOrigin: '',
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
    source: '',
    rightsHolder: '',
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
    source: material.source ?? '',
    rightsHolder: material.rightsHolder ?? '',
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
    source: orNull(values.source),
    rightsHolder: orNull(values.rightsHolder),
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
        }
      },
    ),
  }
}

export function isTranslationComplete(values: TranslationValues) {
  return TRANSLATION_FIELDS.every((field) => values[field].trim())
}

export function isOriginalComplete(values: MaterialFormValues) {
  return (
    isMainLanguage(values.originalLanguageCode) ||
    Boolean(values.originalTitle.trim() && values.originalDescription.trim())
  )
}

// Mirrors the checks the backend runs on submit, so the admin sees all gaps at once
export function missingForSubmit(values: MaterialFormValues, hasPrimaryFile: boolean) {
  const missing: string[] = []
  for (const code of CONTENT_LANGUAGES) {
    if (!isTranslationComplete(values.translations[code])) missing.push(`version.${code}`)
  }
  if (!isOriginalComplete(values)) missing.push('original')
  if (!values.countryId) missing.push('country')
  if (!values.yearOrPeriod.trim()) missing.push('period')
  if (values.categoryIds.length === 0) missing.push('categories')
  if (!values.source.trim()) missing.push('source')
  if (!values.rightsHolder.trim()) missing.push('rightsHolder')
  if (!hasPrimaryFile) missing.push('mainFile')
  return missing
}
