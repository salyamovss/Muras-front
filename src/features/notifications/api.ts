import { request } from '@/shared/api/http'
import { toPage, type SpringPage } from '@/shared/api/types'
import type { AdminNotification } from './types'

const BASE = '/api/v1/notifications'

export async function fetchNotifications(page: number, size: number, signal?: AbortSignal) {
  const raw = await request<SpringPage<AdminNotification>>(BASE, { query: { page, size }, signal })
  return toPage(raw)
}

export const fetchUnreadCount = (signal?: AbortSignal) =>
  request<{ count: number }>(`${BASE}/unread-count`, { signal })

export const markRead = (id: string) => request<void>(`${BASE}/${id}/read`, { method: 'POST' })

export const markAllRead = () => request<void>(`${BASE}/read-all`, { method: 'POST' })
