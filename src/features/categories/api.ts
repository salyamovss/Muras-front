import { request } from '@/shared/api/http'
import { env } from '@/shared/config/env'
import type { Category } from './types'

export function fetchCategories(signal?: AbortSignal) {
  return request<Category[]>('/api/v1/public/categories', { signal })
}

export function categoryCoverUrl(id: string, version: number) {
  return `${env.apiUrl}/api/v1/public/categories/${id}/cover?v=${version}`
}
