import { request } from '@/shared/api/http'
import { toPage, type SpringPage } from '@/shared/api/types'
import { env } from '@/shared/config/env'
import type {
  SupportMessage,
  SupportPageInfo,
  SupportReplyRequest,
  SupportRequest,
  SupportRequestStatus,
  SupportSettings,
} from './types'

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

const requestsPath = '/api/v1/support-requests'

export async function fetchSupportRequests(
  status: SupportRequestStatus | undefined,
  page: number,
  size: number,
  signal?: AbortSignal,
) {
  const raw = await request<SpringPage<SupportRequest>>(requestsPath, {
    query: { status, page, size },
    signal,
  })
  return toPage(raw)
}

export function fetchSupportRequest(id: string, signal?: AbortSignal) {
  return request<SupportRequest>(`${requestsPath}/${id}`, { signal })
}

export function fetchNewSupportCount(signal?: AbortSignal) {
  return request<{ count: number }>(`${requestsPath}/new-count`, { signal })
}

export function setSupportRequestStatus(id: string, status: SupportRequestStatus) {
  return request<SupportRequest>(`${requestsPath}/${id}/status`, {
    method: 'PATCH',
    body: { status },
  })
}

export function replyToSupportRequest(id: string, { files, ...reply }: SupportReplyRequest) {
  const form = new FormData()
  form.append('reply', new Blob([JSON.stringify(reply)], { type: 'application/json' }))
  files.forEach((file) => form.append('files', file))
  return request<SupportRequest>(`${requestsPath}/${id}/replies`, { method: 'POST', body: form })
}

export function deleteSupportRequest(id: string) {
  return request<void>(`${requestsPath}/${id}`, { method: 'DELETE' })
}
