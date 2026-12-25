import { useQueries, useQuery } from '@tanstack/react-query'
import { fetchPublicMaterials } from '@/features/materials/api'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { pickName } from '@/shared/lib/translations'
import { fetchCategories } from './api'
import type { Category } from './types'

// fresh: the material form must show a topic that was just added on request
export function useCategories({ fresh = false } = {}) {
  return useQuery({
    queryKey: ['categories'],
    queryFn: ({ signal }) => fetchCategories(signal),
    staleTime: 10 * 60 * 1000,
    refetchOnMount: fresh ? 'always' : true,
  })
}

export function useCategoryName() {
  const language = useUiLanguage()
  return (category: Category) => pickName(category.names, language, category.slug)
}

export function useCategoryMaterialCounts(categories: Category[] | undefined) {
  return useQueries({
    queries: (categories ?? []).map((category) => ({
      queryKey: ['materials', 'count', 'category', category.id],
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        fetchPublicMaterials({ categoryId: [category.id] }, 0, 1, signal),
      select: (page: { totalItems: number }) => page.totalItems,
      staleTime: 5 * 60 * 1000,
    })),
    combine: (results) =>
      Object.fromEntries(
        (categories ?? []).map((category, index) => [category.id, results[index]?.data]),
      ) as Partial<Record<string, number>>,
  })
}
