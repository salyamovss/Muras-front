import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as api from './api'
import type { SupportReplyRequest, SupportRequestStatus } from './types'

const settingsKey = ['settings', 'support']

export function useSendSupportMessage() {
  return useMutation({ mutationFn: api.sendSupportMessage })
}

export function useSupportSettings() {
  return useQuery({
    queryKey: settingsKey,
    queryFn: ({ signal }) => api.fetchSupportSettings(signal),
  })
}

export function useUpdateSupportSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.updateSupportSettings,
    onSuccess: (data) => queryClient.setQueryData(settingsKey, data),
  })
}

const pageKey = ['support', 'page']

export function useSupportPage() {
  return useQuery({
    queryKey: pageKey,
    queryFn: ({ signal }) => api.fetchSupportPage(signal),
  })
}

export function useUploadSupportQr() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.uploadSupportQr,
    onSuccess: (data) => queryClient.setQueryData(pageKey, data),
  })
}

export function useDeleteSupportQr() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.deleteSupportQr,
    onSuccess: (data) => queryClient.setQueryData(pageKey, data),
  })
}

const requestsKey = ['support-requests']

export function useSupportRequests(
  status: SupportRequestStatus | undefined,
  page: number,
  size: number,
) {
  return useQuery({
    queryKey: [...requestsKey, 'list', status ?? 'all', page, size],
    queryFn: ({ signal }) => api.fetchSupportRequests(status, page, size, signal),
    placeholderData: keepPreviousData,
  })
}

export function useSupportRequest(id: string) {
  return useQuery({
    queryKey: [...requestsKey, 'item', id],
    queryFn: ({ signal }) => api.fetchSupportRequest(id, signal),
  })
}

export function useNewSupportCount(enabled: boolean) {
  return useQuery({
    queryKey: [...requestsKey, 'new-count'],
    queryFn: ({ signal }) => api.fetchNewSupportCount(signal),
    enabled,
    refetchInterval: 60_000,
    select: (data) => data.count,
  })
}

function useRequestUpdate() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: requestsKey })
}

export function useSetSupportStatus(id: string) {
  const refresh = useRequestUpdate()
  return useMutation({
    mutationFn: (status: SupportRequestStatus) => api.setSupportRequestStatus(id, status),
    onSuccess: refresh,
  })
}

export function useReplyToSupportRequest(id: string) {
  const refresh = useRequestUpdate()
  return useMutation({
    mutationFn: (reply: SupportReplyRequest) => api.replyToSupportRequest(id, reply),
    onSuccess: refresh,
  })
}

export function useDeleteSupportRequest() {
  const refresh = useRequestUpdate()
  return useMutation({ mutationFn: api.deleteSupportRequest, onSuccess: refresh })
}
