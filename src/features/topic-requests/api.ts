import type { DictionarySaveRequest } from '@/features/dictionaries/types'
import { request } from '@/shared/api/http'
import type { TopicRequest, TopicRequestCreate } from './types'

const BASE = '/api/v1/topic-requests'

export const createTopicRequest = (body: TopicRequestCreate) =>
  request<TopicRequest>(BASE, { method: 'POST', body })

export const fetchTopicRequests = (signal?: AbortSignal) =>
  request<TopicRequest[]>(BASE, { signal })

export function approveTopicRequest(id: string, { code, ...entry }: DictionarySaveRequest) {
  return request(`${BASE}/${id}/approve`, { method: 'POST', body: { slug: code, ...entry } })
}

export const declineTopicRequest = (id: string, reason: string) =>
  request<void>(`${BASE}/${id}/decline`, { method: 'POST', body: { reason } })
