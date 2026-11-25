import { request } from '@/shared/api/http'
import { toPage, type SpringPage } from '@/shared/api/types'
import type { Category } from './types'

export async function fetchCategories(signal?: AbortSignal) {
  const raw = await request<SpringPage<Category>>('/api/v1/categories', {
    query: { page: 0, size: 100 },
    signal,
  })
  return toPage(raw).items
}
