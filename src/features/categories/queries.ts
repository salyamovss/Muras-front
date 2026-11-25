import { useQuery } from '@tanstack/react-query'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { pickByLanguage } from '@/shared/lib/translations'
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
  return (category: Category) =>
    pickByLanguage(category.categoryTranslations, language)?.name ?? category.slug
}
