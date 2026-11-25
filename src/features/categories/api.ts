import { request } from '@/shared/api/http'
import type { Category } from './types'

export function fetchCategories(signal?: AbortSignal) {
  return request<Category[]>('/api/v1/public/categories', { signal })
}
