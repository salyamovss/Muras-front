export interface Page<T> {
  items: T[]
  page: number
  size: number
  totalItems: number
  totalPages: number
}

interface SpringPageMeta {
  size: number
  number: number
  totalElements: number
  totalPages: number
}

// Spring returns either a flat PageImpl or a PagedModel with a nested "page" object
export type SpringPage<T> = { content: T[] } & (SpringPageMeta | { page: SpringPageMeta })

export function toPage<T>(raw: SpringPage<T>): Page<T> {
  const meta = 'page' in raw ? raw.page : raw
  return {
    items: raw.content,
    page: meta.number,
    size: meta.size,
    totalItems: meta.totalElements,
    totalPages: meta.totalPages,
  }
}
