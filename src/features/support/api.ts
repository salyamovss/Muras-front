import { request } from '@/shared/api/http'
import { env } from '@/shared/config/env'
import type { SupportMessage, SupportPageInfo, SupportSettings } from './types'

export function sendSupportMessage(body: SupportMessage) {
  return request<void>('/api/v1/public/support-messages', { method: 'POST', body })
}

export function fetchSupportSettings(signal?: AbortSignal) {
  return request<SupportSettings>('/api/v1/settings/support', { signal })
}

export function updateSupportSettings(email: string) {
  return request<SupportSettings>('/api/v1/settings/support', { method: 'PUT', body: { email } })
}

export function fetchSupportPage(signal?: AbortSignal) {
  return request<SupportPageInfo>('/api/v1/public/support', { signal })
}

export function supportQrUrl(version: number) {
  return `${env.apiUrl}/api/v1/public/support/qr?v=${version}`
}

export function uploadSupportQr(file: File) {
  const body = new FormData()
  body.append('file', file)
  return request<SupportPageInfo>('/api/v1/settings/support/qr', { method: 'PUT', body })
}

export function deleteSupportQr() {
  return request<SupportPageInfo>('/api/v1/settings/support/qr', { method: 'DELETE' })
}
