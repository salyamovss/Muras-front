import type { MaterialFilters, PublicMaterial } from '@/features/materials/types'
import { ApiError, type Query } from '../http'
import { handleAdminRequest, publishedMaterials } from './admin'
import {
  handleDictionaryRequest,
  publicCategories,
  publicCountries,
  publicLanguages,
} from './dictionaries'

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function springPage<T>(items: T[], page: number, size: number) {
  const start = page * size
  return {
    content: items.slice(start, start + size),
    page: {
      number: page,
      size,
      totalElements: items.length,
      totalPages: Math.ceil(items.length / size),
    },
  }
}

function matchesSearch(material: PublicMaterial, search: string) {
  const needle = search.toLocaleLowerCase()
  return material.translations.some((t) =>
    [t.title, t.description, t.authorName, t.placeOfOrigin, t.keywords]
      .filter(Boolean)
      .some((value) => value!.toLocaleLowerCase().includes(needle)),
  )
}

function listMaterials(query: Query = {}) {
  const filters = query as MaterialFilters
  const page = Number(query.page ?? 0)
  const size = Number(query.size ?? 12)

  let result = publishedMaterials().filter(
    (m) =>
      (!filters.search || matchesSearch(m, filters.search)) &&
      (!filters.materialTypeCode || m.materialTypeCode === filters.materialTypeCode) &&
      (!filters.countryId || m.countryId === filters.countryId) &&
      (!filters.categoryId || m.categoryIds.includes(filters.categoryId)),
  )

  result = [...result].sort((a, b) => {
    const sort = String(query.sort ?? 'NEWEST')
    if (sort === 'TITLE') {
      const lang = String(query.lang ?? 'ru')
      const title = (m: PublicMaterial) =>
        m.translations.find((t) => t.languageCode === lang)?.title ?? ''
      return title(a).localeCompare(title(b), lang)
    }
    const diff = (a.publishedAt ?? '').localeCompare(b.publishedAt ?? '')
    return sort === 'OLDEST' ? diff : -diff
  })

  return springPage(result, page, size)
}

function suggest(q: string, lang: string) {
  const needle = q.trim().toLocaleLowerCase()
  if (needle.length < 2) return { materials: [], categories: [], authors: [] }
  const materials = publishedMaterials().filter((m) => matchesSearch(m, needle))
  const text = (m: PublicMaterial) =>
    m.translations.find((t) => t.languageCode === lang) ?? m.translations[0]
  const authors = new Set(
    materials
      .map((m) => text(m)?.authorName)
      .filter((name): name is string => !!name && name.toLocaleLowerCase().includes(needle)),
  )
  return {
    materials: materials.slice(0, 6).map((m) => ({
      slug: m.slug,
      title: text(m)?.title ?? '',
      materialTypeCode: m.materialTypeCode,
      authorName: text(m)?.authorName ?? null,
      yearOrPeriod: m.yearOrPeriod,
    })),
    categories: publicCategories()
      .map((c) => ({ id: c.id, slug: c.slug, name: c.names[lang] ?? c.names.ru ?? '' }))
      .filter((c) => c.name.toLocaleLowerCase().includes(needle))
      .slice(0, 3),
    authors: [...authors].slice(0, 3),
  }
}

export async function handleMockRequest<T>(
  method: string,
  path: string,
  query?: Query,
  body?: unknown,
): Promise<T> {
  await delay(250)

  const admin = handleAdminRequest(method, path, query, body)
  if (admin.handled) return admin.data as T

  const dictionary = handleDictionaryRequest(method, path, query, body)
  if (dictionary.handled) return dictionary.data as T

  if (method === 'GET' && path === '/api/v1/public/support') {
    return { qrVersion: null } as T
  }

  if (method === 'POST' && path === '/api/v1/public/support-messages') {
    return undefined as T
  }

  if (method === 'GET' && path === '/api/v1/public/materials') {
    return listMaterials(query) as T
  }

  if (method === 'GET' && path === '/api/v1/public/search/suggestions') {
    return suggest(String(query?.q ?? ''), String(query?.lang ?? 'ru')) as T
  }

  const slugMatch = path.match(/^\/api\/v1\/public\/materials\/(.+)$/)
  if (method === 'GET' && slugMatch) {
    const found = publishedMaterials().find((m) => m.slug === decodeURIComponent(slugMatch[1]))
    if (!found) throw new ApiError(404, { message: 'Material not found' })
    return found as T
  }

  if (method === 'GET' && path === '/api/v1/public/categories') {
    return publicCategories() as T
  }

  if (method === 'GET' && path === '/api/v1/public/original-languages') {
    return publicLanguages() as T
  }

  if (method === 'GET' && path === '/api/v1/public/countries') {
    return publicCountries() as T
  }

  throw new ApiError(501, { message: `No mock for ${method} ${path}` })
}
