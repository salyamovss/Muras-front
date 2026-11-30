import type { AdminMaterial } from '@/features/admin-materials/types'
import type { PublicMaterial } from '@/features/materials/types'
import { request } from '@/shared/api/http'

export const MAX_RECOMMENDATIONS = 24

export const fetchRecommendations = (signal?: AbortSignal) =>
  request<AdminMaterial[]>('/api/v1/recommendations', { signal })

export const saveRecommendations = (materialIds: string[]) =>
  request<AdminMaterial[]>('/api/v1/recommendations', { method: 'PUT', body: { materialIds } })

// Chosen by the superadmin, or the latest published ones when the list is empty
export const fetchPublicRecommendations = (limit: number, signal?: AbortSignal) =>
  request<PublicMaterial[]>('/api/v1/public/recommendations', { query: { limit }, signal })
