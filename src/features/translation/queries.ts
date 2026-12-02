import { useMutation, useQuery } from '@tanstack/react-query'
import * as api from './api'

export function useTranslationEnabled() {
  const status = useQuery({
    queryKey: ['translation-status'],
    queryFn: ({ signal }) => api.fetchTranslationStatus(signal),
    staleTime: Infinity,
  })
  return status.data?.enabled ?? false
}

export function useTranslateTexts() {
  return useMutation({ mutationFn: api.translateTexts })
}
