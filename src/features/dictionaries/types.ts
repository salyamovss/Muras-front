import type { LocalizedNames } from '@/shared/lib/translations'

export type DictionaryKind = 'countries' | 'categories' | 'languages'

export interface DictionaryCountry {
  id: string
  code: string
  names: LocalizedNames
  visible: boolean
  defaultCountry: boolean
  coverVersion: number | null
  materialsCount: number
}

export interface DictionaryCategory {
  id: string
  slug: string
  names: LocalizedNames
  descriptions: LocalizedNames
  coverVersion: number | null
  visible: boolean
  materialsCount: number
}

export interface DictionaryLanguage {
  code: string
  names: LocalizedNames
  main: boolean
  visible: boolean
  materialsCount: number
}

export interface DictionaryMaterialType {
  code: string
  names: LocalizedNames
  materialsCount: number
}

// Единый вид строки для таблицы: key — то, что идёт в URL (id или код языка).
export interface DictionaryEntry {
  key: string
  code: string
  names: LocalizedNames
  visible: boolean
  materialsCount: number
  isDefault?: boolean
  locked?: boolean
  descriptions?: LocalizedNames
  coverVersion?: number | null
}

export interface DictionarySaveRequest {
  code: string
  names: LocalizedNames
  descriptions?: LocalizedNames
  visible: boolean
}
