import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as api from './api'

const keys = {
  all: ['notifications'] as const,
  list: (page: number, size: number) => ['notifications', 'list', page, size] as const,
  unread: ['notifications', 'unread'] as const,
}

const POLL_INTERVAL = 60_000

export function useUnreadCount() {
  return useQuery({
    queryKey: keys.unread,
    queryFn: ({ signal }) => api.fetchUnreadCount(signal),
    refetchInterval: POLL_INTERVAL,
    refetchOnWindowFocus: true,
    select: (data) => data.count,
  })
}

export function useNotifications(page: number, size: number, enabled = true) {
  return useQuery({
    queryKey: keys.list(page, size),
    queryFn: ({ signal }) => api.fetchNotifications(page, size, signal),
    placeholderData: keepPreviousData,
    staleTime: 0,
    enabled,
  })
}

function useInboxMutation<T>(fn: (variables: T) => Promise<unknown>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => client.invalidateQueries({ queryKey: keys.all }),
  })
}

export function useMarkRead() {
  return useInboxMutation((id: string) => api.markRead(id))
}

export function useMarkAllRead() {
  return useInboxMutation(() => api.markAllRead())
}
