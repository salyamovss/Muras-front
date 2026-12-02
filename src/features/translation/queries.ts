import { useMutation, useQuery } from '@tanstack/react-query'
import * as api from './api'

export type TranslationAvailability = 'loading' | 'enabled' | 'notConfigured' | 'noBackend'

export function useTranslationAvailability(): TranslationAvailability {
  const status = useQuery({
    queryKey: ['translation-status'],
    queryFn: ({ signal }) => api.fetchTranslationStatus(signal),
    staleTime: 60_000,
    retry: false,
  })
  if (status.isPending) return 'loading'
  // An old backend without the endpoint answers 404
  if (status.isError) return 'noBackend'
  return status.data.enabled ? 'enabled' : 'notConfigured'
}

export function useTranslateTexts() {
  return useMutation({ mutationFn: api.translateTexts })
}
