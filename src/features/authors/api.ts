import { request } from '@/shared/api/http'
import { toPage, type SpringPage } from '@/shared/api/types'
import type { Author, AuthorFilters } from './types'

export async function fetchAuthors(
  filters: AuthorFilters,
  lang: string,
  page: number,
  size: number,
  signal?: AbortSignal,
) {
  const raw = await request<SpringPage<Author>>('/api/v1/public/authors', {
    query: { ...filters, lang, page, size },
    signal,
  })
  return toPage(raw)
}

export function fetchAuthorLetters(lang: string, signal?: AbortSignal) {
  return request<string[]>('/api/v1/public/authors/letters', { query: { lang }, signal })
}
