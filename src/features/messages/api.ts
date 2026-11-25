import { request } from '@/shared/api/http'
import type { MessageRequest, MessageResult, Recipient } from './types'

export function fetchRecipients(signal?: AbortSignal) {
  return request<Recipient[]>('/api/v1/messages/recipients', { signal })
}

export function sendMessage(body: MessageRequest) {
  return request<MessageResult>('/api/v1/messages', { method: 'POST', body })
}
