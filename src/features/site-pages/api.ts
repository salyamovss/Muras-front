import { request } from '@/shared/api/http'
import type { SitePageKey, SitePageTexts } from './types'

export function fetchSitePage(page: SitePageKey, signal?: AbortSignal) {
  return request<SitePageTexts>(`/api/v1/public/pages/${page}`, { signal })
}

export function updateSitePage(page: SitePageKey, texts: SitePageTexts) {
  return request<SitePageTexts>(`/api/v1/settings/pages/${page}`, { method: 'PUT', body: texts })
}
