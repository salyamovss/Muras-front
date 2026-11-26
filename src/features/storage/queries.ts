import { useQuery } from '@tanstack/react-query'
import { fetchStorageUsage } from './api'

export function useStorageUsage(enabled = true) {
  return useQuery({
    queryKey: ['storage-usage'],
    queryFn: ({ signal }) => fetchStorageUsage(signal),
    enabled,
    staleTime: 60_000,
  })
}
