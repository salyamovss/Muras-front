import { useQueryClient } from '@tanstack/react-query'
import { adminPaths } from '@/layouts/AdminLayout/adminNav'
import type { AdminNotification } from './types'

export function useNotificationTarget() {
  const client = useQueryClient()
  return ({ type, materialId }: AdminNotification) => {
    if (type === 'TOPIC_REQUESTED') return `${adminPaths.dictionaries}?tab=categories`
    if (type === 'TOPIC_ADDED') {
      // the form may already be open with the old list of topics
      void client.invalidateQueries({ queryKey: ['categories'] })
      if (materialId) return adminPaths.editMaterial(materialId)
    }
    return materialId ? adminPaths.material(materialId) : null
  }
}
