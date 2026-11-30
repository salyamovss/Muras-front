import { keepPreviousData, useQueries, useQuery } from '@tanstack/react-query'
import { fetchPublicMaterial, fetchPublicMaterials, fetchSearchSuggestions } from './api'
import { MATERIAL_TYPES } from './lib/materialTypeIcon'
import type { MaterialFilters, MaterialTypeCode } from './types'

export const materialKeys = {
  all: ['materials'] as const,
  list: (filters: MaterialFilters, page: number, size: number) =>
    [...materialKeys.all, 'list', filters, page, size] as const,
  detail: (slug: string) => [...materialKeys.all, 'detail', slug] as const,
  suggestions: (q: string, lang?: string) => [...materialKeys.all, 'suggestions', q, lang] as const,
}

export function usePublicMaterials(
  filters: MaterialFilters,
  page = 0,
  size = 12,
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: materialKeys.list(filters, page, size),
    queryFn: ({ signal }) => fetchPublicMaterials(filters, page, size, signal),
    placeholderData: keepPreviousData,
    enabled: options.enabled,
  })
}

export const MIN_SUGGESTION_LENGTH = 2

export function useSearchSuggestions(q: string, lang?: string) {
  return useQuery({
    queryKey: materialKeys.suggestions(q, lang),
    queryFn: ({ signal }) => fetchSearchSuggestions(q, signal),
    enabled: q.length >= MIN_SUGGESTION_LENGTH,
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  })
}

export function usePublicMaterial(slug: string) {
  return useQuery({
    queryKey: materialKeys.detail(slug),
    queryFn: ({ signal }) => fetchPublicMaterial(slug, signal),
  })
}

export function useMaterialTypeCounts() {
  return useQueries({
    queries: MATERIAL_TYPES.map((type) => ({
      queryKey: [...materialKeys.all, 'count', 'type', type],
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        fetchPublicMaterials({ materialTypeCode: [type] }, 0, 1, signal),
      select: (page: { totalItems: number }) => page.totalItems,
      staleTime: 5 * 60 * 1000,
    })),
    combine: (results) =>
      Object.fromEntries(
        MATERIAL_TYPES.map((type, index) => [type, results[index]?.data]),
      ) as Partial<Record<MaterialTypeCode, number>>,
  })
}
