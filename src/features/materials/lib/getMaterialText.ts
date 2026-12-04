import { pickByLanguage } from '@/shared/lib/translations'
import type { PublicMaterial } from '../types'

export function getMaterialText(material: PublicMaterial, language: string) {
  const translation = pickByLanguage(material.translations, language)
  return {
    title: translation?.title ?? material.originalTitle ?? '',
    description: translation?.description ?? null,
    authorName: translation?.authorName ?? null,
    placeOfOrigin: translation?.placeOfOrigin ?? null,
    keywords: translation?.keywords ?? null,
    source: translation?.source ?? null,
    rightsHolder: translation?.rightsHolder ?? null,
    languageCode: translation?.languageCode,
    isFallback: translation?.languageCode !== language,
  }
}
