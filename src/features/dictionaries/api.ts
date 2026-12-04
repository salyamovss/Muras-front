import { request } from '@/shared/api/http'
import type {
  DictionaryCategory,
  DictionaryCountry,
  DictionaryEntry,
  DictionaryKind,
  DictionaryLanguage,
  DictionaryMaterialType,
  DictionarySaveRequest,
} from './types'

const bases: Record<DictionaryKind, string> = {
  countries: '/api/v1/countries',
  categories: '/api/v1/categories',
  languages: '/api/v1/original-languages',
}

export async function fetchDictionary(
  kind: DictionaryKind,
  signal?: AbortSignal,
): Promise<DictionaryEntry[]> {
  if (kind === 'countries') {
    const items = await request<DictionaryCountry[]>(bases.countries, { signal })
    return items.map((item) => ({
      key: item.id,
      code: item.code,
      names: item.names,
      visible: item.visible,
      materialsCount: item.materialsCount,
      isDefault: item.defaultCountry,
      coverVersion: item.coverVersion,
    }))
  }
  if (kind === 'categories') {
    const items = await request<DictionaryCategory[]>(bases.categories, { signal })
    return items.map((item) => ({
      key: item.id,
      code: item.slug,
      names: item.names,
      visible: item.visible,
      materialsCount: item.materialsCount,
      descriptions: item.descriptions,
      coverVersion: item.coverVersion,
    }))
  }
  const items = await request<DictionaryLanguage[]>(bases.languages, { signal })
  return items.map((item) => ({
    key: item.code,
    code: item.code,
    names: item.names,
    visible: item.visible,
    materialsCount: item.materialsCount,
    locked: item.main,
  }))
}

function toBody(kind: DictionaryKind, body: DictionarySaveRequest, creating: boolean) {
  const { code, names, descriptions, visible } = body
  if (kind === 'categories') return { slug: code, names, descriptions, visible }
  if (kind === 'languages' && !creating) return { names, visible }
  return { code, names, visible }
}

export function createEntry(kind: DictionaryKind, body: DictionarySaveRequest) {
  return request(bases[kind], { method: 'POST', body: toBody(kind, body, true) })
}

export function updateEntry(kind: DictionaryKind, key: string, body: DictionarySaveRequest) {
  return request(`${bases[kind]}/${key}`, { method: 'PUT', body: toBody(kind, body, false) })
}

export function setEntryVisibility(kind: DictionaryKind, key: string, visible: boolean) {
  return request(`${bases[kind]}/${key}/visibility`, { method: 'PATCH', body: { visible } })
}

export function deleteEntry(kind: DictionaryKind, key: string, withMaterials = false) {
  return request<void>(`${bases[kind]}/${key}`, {
    method: 'DELETE',
    query: withMaterials ? { withMaterials: true } : undefined,
  })
}

export function makeDefaultCountry(id: string) {
  return request(`${bases.countries}/${id}/default`, { method: 'PUT' })
}

export type CoverKind = 'countries' | 'categories'

export function uploadCover(kind: CoverKind, id: string, file: File) {
  const body = new FormData()
  body.append('file', file)
  return request<{ coverVersion: number | null }>(`${bases[kind]}/${id}/cover`, {
    method: 'PUT',
    body,
  })
}

export function deleteCover(kind: CoverKind, id: string) {
  return request<{ coverVersion: number | null }>(`${bases[kind]}/${id}/cover`, {
    method: 'DELETE',
  })
}

export function fetchMaterialTypes(signal?: AbortSignal) {
  return request<DictionaryMaterialType[]>('/api/v1/material-types', { signal })
}
