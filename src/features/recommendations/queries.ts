import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as api from './api'

const keys = {
  admin: ['recommendations', 'admin'] as const,
  public: (limit: number) => ['recommendations', 'public', limit] as const,
}

export function useRecommendations() {
  return useQuery({
    queryKey: keys.admin,
    queryFn: ({ signal }) => api.fetchRecommendations(signal),
  })
}

export function useSaveRecommendations() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: api.saveRecommendations,
    onSuccess: (saved) => {
      client.setQueryData(keys.admin, saved)
      void client.invalidateQueries({ queryKey: ['recommendations', 'public'] })
    },
  })
}

export function usePublicRecommendations(limit = 8) {
  return useQuery({
    queryKey: keys.public(limit),
    queryFn: ({ signal }) => api.fetchPublicRecommendations(limit, signal),
    // the superadmin often checks the site in another tab right after saving
    staleTime: 0,
    refetchOnWindowFocus: true,
  })
}
