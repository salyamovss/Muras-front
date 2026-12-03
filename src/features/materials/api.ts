import { request } from '@/shared/api/http'
import { env } from '@/shared/config/env'
import { toPage, type SpringPage } from '@/shared/api/types'
import i18n from '@/shared/i18n'
import type { MaterialFilters, MaterialSort, PublicMaterial, SearchSuggestions } from './types'

const SORT_PARAM: Record<MaterialSort, string> = {
  relevance: 'RELEVANCE',
  newest: 'NEWEST',
  oldest: 'OLDEST',
  title: 'TITLE',
}

export async function fetchPublicMaterials(
  filters: MaterialFilters,
  page: number,
  size: number,
  signal?: AbortSignal,
) {
  const raw = await request<SpringPage<PublicMaterial>>('/api/v1/public/materials', {
    query: {
      ...filters,
      sort: filters.sort && SORT_PARAM[filters.sort],
      lang: filters.sort === 'title' || filters.search ? i18n.resolvedLanguage : undefined,
      page,
      size,
    },
    signal,
  })
  return toPage(raw)
}

export function fetchPublicMaterial(slug: string, signal?: AbortSignal) {
  return request<PublicMaterial>(`/api/v1/public/materials/${encodeURIComponent(slug)}`, {
    signal,
  })
}

export function publicFileUrl(slug: string, fileId: string, download = false) {
  const path = `/api/v1/public/materials/${encodeURIComponent(slug)}/files/${fileId}`
  return env.apiUrl + path + (download ? '?download=true' : '')
}

export function fetchSearchSuggestions(q: string, signal?: AbortSignal) {
  return request<SearchSuggestions>('/api/v1/public/search/suggestions', {
    query: { q, lang: i18n.resolvedLanguage },
    signal,
  })
}
