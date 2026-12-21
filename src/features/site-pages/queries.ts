import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as api from './api'
import type { SitePageKey, SitePageTexts } from './types'

const key = (page: SitePageKey) => ['site-pages', page]

export function useSitePage(page: SitePageKey, enabled = true) {
  return useQuery({
    queryKey: key(page),
    enabled,
    queryFn: ({ signal }) => api.fetchSitePage(page, signal),
    staleTime: 5 * 60_000,
  })
}

export function useUpdateSitePage(page: SitePageKey) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (texts: SitePageTexts) => api.updateSitePage(page, texts),
    onSuccess: (data) => queryClient.setQueryData(key(page), data),
  })
}
