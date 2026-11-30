import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as api from './api'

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
