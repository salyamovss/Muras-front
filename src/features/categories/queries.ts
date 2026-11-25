import { useQuery } from '@tanstack/react-query'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { pickName } from '@/shared/lib/translations'
import { fetchCategories } from './api'
import type { Category } from './types'

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: ({ signal }) => fetchCategories(signal),
    staleTime: 10 * 60 * 1000,
  })
}

export function useCategoryName() {
  const language = useUiLanguage()
  return (category: Category) => pickName(category.names, language, category.slug)
}
