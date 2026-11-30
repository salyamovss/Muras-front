import { request } from '@/shared/api/http'
import type { MessageRequest, MessageResult, Recipient } from './types'

export function fetchRecipients(signal?: AbortSignal) {
  return request<Recipient[]>('/api/v1/messages/recipients', { signal })
}

export function sendMessage({ files, ...message }: MessageRequest & { files?: File[] }) {
  if (!files?.length) {
    return request<MessageResult>('/api/v1/messages', { method: 'POST', body: message })
  }
  const form = new FormData()
  form.append('message', new Blob([JSON.stringify(message)], { type: 'application/json' }))
  files.forEach((file) => form.append('files', file))
  return request<MessageResult>('/api/v1/messages', { method: 'POST', body: form })
}
