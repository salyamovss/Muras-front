import type { PublicMaterial, SearchMatchField } from '@/features/materials/types'
import { ApiError, type Query } from '../http'
import {
  currentSupportEmail,
  handleAdminRequest,
  publishedMaterials,
  siteContacts,
  sitePages,
} from './admin'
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

function matchedFields(material: PublicMaterial, search: string) {
  const needle = search.toLocaleLowerCase()
  const has = (...values: (string | null | undefined)[]) =>
    values.some((value) => value?.toLocaleLowerCase().includes(needle))
  const fields: Record<SearchMatchField, boolean> = {
    title: material.translations.some((t) => has(t.title)) || has(material.originalTitle),
    author: material.translations.some((t) => has(t.authorName)),
    keywords: material.translations.some((t) => has(t.keywords)),
    description: material.translations.some((t) => has(t.description)),
    source: material.translations.some((t) => has(t.source)),
    rightsHolder: material.translations.some((t) => has(t.rightsHolder)),
    place: material.translations.some((t) => has(t.placeOfOrigin)),
    period: has(material.yearOrPeriod),
    category: false,
    country: false,
    type: false,
    language: false,
  }
  return (Object.keys(fields) as SearchMatchField[]).filter((field) => fields[field])
}

function snippetOf(material: PublicMaterial, search: string) {
  const description = material.translations.find((t) =>
    t.description?.toLocaleLowerCase().includes(search.toLocaleLowerCase()),
  )?.description
  if (!description) return null
  const at = description.toLocaleLowerCase().indexOf(search.toLocaleLowerCase())
  const start = Math.max(0, at - 60)
  return (
    description.slice(start, at) +
    '⟦' +
    description.slice(at, at + search.length) +
    '⟧' +
    description.slice(at + search.length, at + search.length + 80)
  )
}

function matchesSearch(material: PublicMaterial, search: string) {
  return matchedFields(material, search).length > 0
}

const asList = (value: unknown) =>
  value === undefined ? [] : ([] as string[]).concat(value as string)

function listMaterials(query: Query = {}) {
  const filters = {
    search: query.search as string | undefined,
    materialTypeCode: asList(query.materialTypeCode),
    countryId: asList(query.countryId),
    categoryId: asList(query.categoryId),
  }
  const page = Number(query.page ?? 0)
  const size = Number(query.size ?? 12)

  let result = publishedMaterials().filter(
    (m) =>
      (!filters.search || matchesSearch(m, filters.search)) &&
      (!filters.materialTypeCode.length ||
        filters.materialTypeCode.includes(m.materialTypeCode ?? '')) &&
      (!filters.countryId.length || filters.countryId.includes(m.countryId ?? '')) &&
      (!filters.categoryId.length || m.categoryIds.some((id) => filters.categoryId.includes(id))),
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

  if (filters.search) {
    const search = filters.search
    result = result.map((m) => {
      const fields = matchedFields(m, search)
      return {
        ...m,
        searchMatch: {
          fields,
          snippet: fields.includes('description') ? snippetOf(m, search) : null,
        },
      }
    })
  }

  return springPage(result, page, size)
}

function authorRows(lang: string) {
  const byName = new Map<
    string,
    { name: string; materialsCount: number; countryCode: string | null }
  >()
  for (const material of publishedMaterials()) {
    const name = material.translations.find((t) => t.languageCode === lang)?.authorName?.trim()
    if (!name) continue
    const code = publicCountries().find((c) => c.id === material.countryId)?.code ?? null
    const row = byName.get(name) ?? { name, materialsCount: 0, countryCode: code }
    row.materialsCount += 1
    byName.set(name, row)
  }
  return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name, lang))
}

function listAuthors(query: Query = {}) {
  const lang = String(query.lang ?? 'ru')
  const search = String(query.search ?? '').toLocaleLowerCase()
  const letter = String(query.letter ?? '').toLocaleUpperCase()
  const rows = authorRows(lang).filter(
    (a) =>
      (!search || a.name.toLocaleLowerCase().includes(search)) &&
      (!letter || a.name.charAt(0).toLocaleUpperCase() === letter),
  )
  return springPage(rows, Number(query.page ?? 0), Number(query.size ?? 24))
}

function authorLetters(lang: string) {
  return [...new Set(authorRows(lang).map((a) => a.name.charAt(0).toLocaleUpperCase()))].sort()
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

  const pageMatch = path.match(/^\/api\/v1\/public\/pages\/(\w+)$/)
  if (method === 'GET' && pageMatch) {
    return (sitePages[pageMatch[1]] ?? { ky: null, ru: null, en: null }) as T
  }

  if (method === 'GET' && path === '/api/v1/public/contacts') {
    return { ...siteContacts, email: currentSupportEmail() } as T
  }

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

  if (method === 'GET' && path === '/api/v1/public/authors') {
    return listAuthors(query) as T
  }

  if (method === 'GET' && path === '/api/v1/public/authors/letters') {
    return authorLetters(String(query?.lang ?? 'ru')) as T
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
