export type MaterialTypeCode = 'PDF' | 'IMAGE' | 'AUDIO' | 'VIDEO'

export type AccessType = 'OPEN_ACCESS' | 'READ_ONLY'

export type ContentLanguage = 'ky' | 'ru' | 'en'

export interface MaterialTranslation {
  languageCode: ContentLanguage
  title: string
  description: string | null
  keywords: string | null
  authorName: string | null
  placeOfOrigin: string | null
}

export type FileRole = 'PRIMARY' | 'COVER' | 'SUPPLEMENTARY'

export interface MaterialFile {
  id: string
  fileRole: FileRole
  originalFileName: string
  contentType: string
  sizeBytes: number | null
  createdAt: string
}

export interface PublicMaterial {
  id: string
  slug: string
  materialTypeCode: MaterialTypeCode
  accessType: AccessType
  countryId: string | null
  source: string | null
  rightsHolder: string | null
  yearOrPeriod: string | null
  placeLatitude?: number | null
  placeLongitude?: number | null
  categoryIds: string[]
  originalLanguageCode: string | null
  originalTitle: string | null
  originalDescription: string | null
  publishedAt: string | null
  translations: MaterialTranslation[]
  files?: MaterialFile[]
  searchMatch?: SearchMatch | null
}

export type SearchMatchField =
  | 'title'
  | 'author'
  | 'keywords'
  | 'description'
  | 'source'
  | 'rightsHolder'
  | 'place'
  | 'period'
  | 'category'
  | 'country'
  | 'type'
  | 'language'

export interface SearchMatch {
  fields: SearchMatchField[]
  snippet: string | null
}

export type MaterialSort = 'relevance' | 'newest' | 'oldest' | 'title'

export interface MaterialFilters {
  search?: string
  materialTypeCode?: MaterialTypeCode[]
  countryId?: string[]
  categoryId?: string[]
  sort?: MaterialSort
}

export interface SearchSuggestions {
  materials: {
    slug: string
    title: string
    materialTypeCode: MaterialTypeCode | null
    authorName: string | null
    yearOrPeriod: string | null
  }[]
  categories: { id: string; slug: string; name: string }[]
  authors: string[]
}
