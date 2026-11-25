import { request } from '@/shared/api/http'
import { env } from '@/shared/config/env'
import { toPage, type SpringPage } from '@/shared/api/types'
import type { MaterialFilters, PublicMaterial } from './types'

export async function fetchPublicMaterials(
  filters: MaterialFilters,
  page: number,
  size: number,
  signal?: AbortSignal,
) {
  const raw = await request<SpringPage<PublicMaterial>>('/api/v1/public/materials', {
    query: { ...filters, page, size },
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
