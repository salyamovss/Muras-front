import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminMaterialKeys } from '@/features/admin-materials/queries'
import { fetchStorageUsage, purgeDeletedMaterials, purgeMaterial } from './api'

export function useStorageUsage(enabled = true) {
  return useQuery({
    queryKey: ['storage-usage'],
    queryFn: ({ signal }) => fetchStorageUsage(signal),
    enabled,
    staleTime: 60_000,
  })
}

export function usePurge() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string | null) => (id ? purgeMaterial(id) : purgeDeletedMaterials()),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['storage-usage'] })
      void queryClient.invalidateQueries({ queryKey: adminMaterialKeys.all })
      void queryClient.invalidateQueries({ queryKey: ['materials'] })
    },
  })
}
