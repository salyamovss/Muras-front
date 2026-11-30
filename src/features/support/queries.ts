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
