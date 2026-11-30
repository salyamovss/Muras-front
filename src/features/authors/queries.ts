import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { fetchAuthorLetters, fetchAuthors } from './api'
import type { AuthorFilters } from './types'

export const AUTHORS_PAGE_SIZE = 24

export function useAuthors(filters: AuthorFilters, page: number) {
  const lang = useUiLanguage()
  return useQuery({
    queryKey: ['authors', lang, filters, page],
    queryFn: ({ signal }) => fetchAuthors(filters, lang, page, AUTHORS_PAGE_SIZE, signal),
    placeholderData: keepPreviousData,
  })
}

export function useAuthorLetters() {
  const lang = useUiLanguage()
  return useQuery({
    queryKey: ['authors', 'letters', lang],
    queryFn: ({ signal }) => fetchAuthorLetters(lang, signal),
    staleTime: 5 * 60 * 1000,
  })
}
