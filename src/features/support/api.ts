import { request } from '@/shared/api/http'
import type { SupportMessage, SupportSettings } from './types'

export function sendSupportMessage(body: SupportMessage) {
  return request<void>('/api/v1/public/support-messages', { method: 'POST', body })
}

export function fetchSupportSettings(signal?: AbortSignal) {
  return request<SupportSettings>('/api/v1/settings/support', { signal })
}

export function updateSupportSettings(email: string) {
  return request<SupportSettings>('/api/v1/settings/support', { method: 'PUT', body: { email } })
}
