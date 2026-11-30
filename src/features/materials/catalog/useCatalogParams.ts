import { useSearchParams } from 'react-router'
import { MATERIAL_TYPES } from '../lib/materialTypeIcon'
import type { MaterialSort, MaterialTypeCode } from '../types'

export interface CatalogParams {
  q: string
  type: MaterialTypeCode[]
  country: string[]
  category: string[]
  sort: MaterialSort
  page: number
}

const SORTS: MaterialSort[] = ['relevance', 'newest', 'oldest', 'title']

// With a search query the best matches go first, otherwise the newest
export const defaultSort = (q: string): MaterialSort => (q ? 'relevance' : 'newest')

const KEYS = ['q', 'type', 'country', 'category', 'sort', 'page'] as const

export function useCatalogParams() {
  const [searchParams, setSearchParams] = useSearchParams()

  // Several values of one filter go into one parameter: ?type=PDF,AUDIO
  const list = (key: string) => (searchParams.get(key) ?? '').split(',').filter(Boolean)
  const sort = searchParams.get('sort') as MaterialSort | null
  const page = Number(searchParams.get('page'))
  const q = searchParams.get('q') ?? ''

  const params: CatalogParams = {
    q,
    type: list('type').filter((t): t is MaterialTypeCode =>
      MATERIAL_TYPES.includes(t as MaterialTypeCode),
    ),
    country: list('country'),
    category: list('category'),
    sort: sort && SORTS.includes(sort) && (q || sort !== 'relevance') ? sort : defaultSort(q),
    page: Number.isInteger(page) && page > 0 ? page : 1,
  }

  // Any change other than the page itself sends the user back to the first page
  const update = (patch: Partial<CatalogParams>) => {
    const next = { ...params, page: 1, ...patch }
    // A sort the user picked stays, the default one follows the new query
    if (!('sort' in patch) && params.sort === defaultSort(params.q)) next.sort = defaultSort(next.q)
    const query = new URLSearchParams()
    for (const key of KEYS) {
      const value = next[key]
      const isDefault =
        (key === 'sort' && value === defaultSort(next.q)) ||
        (key === 'page' && value === 1) ||
        (Array.isArray(value) ? value.length === 0 : !value)
      if (!isDefault) query.set(key, Array.isArray(value) ? value.join(',') : String(value))
    }
    setSearchParams(query)
  }

  const reset = () => setSearchParams(params.q ? { q: params.q } : {})

  return { params, update, reset }
}
