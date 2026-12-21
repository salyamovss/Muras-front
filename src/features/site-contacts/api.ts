import { request } from '@/shared/api/http'
import type { SiteContacts } from './types'

export function fetchSiteContacts(signal?: AbortSignal) {
  return request<SiteContacts>('/api/v1/public/contacts', { signal })
}

export function fetchContactsSettings(signal?: AbortSignal) {
  return request<SiteContacts>('/api/v1/settings/contacts', { signal })
}

export function updateContactsSettings(body: SiteContacts) {
  return request<SiteContacts>('/api/v1/settings/contacts', { method: 'PUT', body })
}
