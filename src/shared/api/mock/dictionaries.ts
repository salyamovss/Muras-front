import type {
  DictionaryCategory,
  DictionaryCountry,
  DictionaryLanguage,
  DictionaryMaterialType,
} from '@/features/dictionaries/types'
import type { TopicRequest, TopicRequestCreate } from '@/features/topic-requests/types'
import type { LocalizedNames } from '@/shared/lib/translations'
import { ApiError, type Query } from '../http'
import { store } from './admin'
import { categories, countries, originalLanguages } from './fixtures'

let topicRequests: TopicRequest[] = [
  {
    id: 'topic-request-1',
    name: 'Охота с беркутом',
    language: 'ru',
    comment: 'Для серии фотографий о беркутчи',
    status: 'NEW',
    requestedBy: 'Данияр Садыков',
    materialId: null,
    materialTitle: null,
    createdAt: new Date().toISOString(),
  },
]

const MAIN_LANGUAGES = ['ky', 'ru', 'en']

const countryStore = countries.map((item) => ({
  ...item,
  coverVersion: null as number | null,
  visible: true,
}))
const categoryDescriptions: Record<string, string> = {
  'traditional-knowledge': 'Народная медицина, календарь, кочевой быт и знания о природе',
  crafts: 'Войлок, ковры, вышивка, резьба по дереву и ювелирное дело',
  'oral-tradition': 'Эпосы, сказки, пословицы и песни, передававшиеся из уст в уста',
  music: 'Комуз, домбра, рубаб и записи народных исполнителей',
}

const categoryStore = categories.map((item, index) => ({
  ...item,
  descriptions: categoryDescriptions[item.slug] ? { ru: categoryDescriptions[item.slug] } : {},
  coverVersion: index < 4 ? 1 : null,
  visible: true,
}))
const languageStore: Omit<DictionaryLanguage, 'materialsCount'>[] = originalLanguages.map(
  (item) => ({
    ...item,
    main: MAIN_LANGUAGES.includes(item.code),
    visible: true,
  }),
)

const materialTypes = [
  { code: 'PDF', names: { ky: 'Документ', ru: 'Документ', en: 'Document' } },
  { code: 'IMAGE', names: { ky: 'Сүрөт', ru: 'Фотография', en: 'Photo' } },
  { code: 'AUDIO', names: { ky: 'Аудио', ru: 'Аудиозапись', en: 'Audio' } },
  { code: 'VIDEO', names: { ky: 'Видео', ru: 'Видео', en: 'Video' } },
]

const count = (predicate: (material: (typeof store)[number]) => boolean) =>
  store.filter(predicate).length

export const publicCountries = () =>
  countryStore
    .filter((item) => item.visible)
    .map(({ id, code, names, defaultCountry, coverVersion }) => ({
      id,
      code,
      names,
      defaultCountry,
      coverVersion,
    }))

export const publicCategories = () =>
  categoryStore
    .filter((item) => item.visible)
    .map(({ id, slug, names, descriptions, coverVersion }) => ({
      id,
      slug,
      names,
      descriptions,
      coverVersion,
    }))

export const publicLanguages = () =>
  languageStore.filter((item) => item.visible).map(({ code, names }) => ({ code, names }))

interface SaveBody {
  code?: string
  slug?: string
  names: LocalizedNames
  descriptions?: LocalizedNames
  visible?: boolean
}

function conflict(message: string): never {
  throw new ApiError(409, { message })
}

function notFound(): never {
  throw new ApiError(404, { message: 'Not found' })
}

function inUse(materialsCount: number) {
  if (materialsCount > 0) conflict('Нельзя удалить: запись используется в материалах')
}

export function handleDictionaryRequest(
  method: string,
  path: string,
  _query: Query = {},
  body: unknown,
): { handled: true; data: unknown } | { handled: false } {
  const ok = (data: unknown = undefined) => ({ handled: true as const, data })
  const save = body as SaveBody

  if (method === 'GET' && path === '/api/v1/material-types') {
    return ok(
      materialTypes.map<DictionaryMaterialType>((item) => ({
        ...item,
        materialsCount: count((m) => m.materialTypeCode === item.code),
      })),
    )
  }

  const countryMatch = path.match(
    /^\/api\/v1\/countries(?:\/([^/]+))?(\/default|\/visibility|\/cover)?$/,
  )
  if (countryMatch) {
    const [, id, action] = countryMatch
    const withCount = (item: (typeof countryStore)[number]): DictionaryCountry => ({
      ...item,
      materialsCount: count((m) => m.countryId === item.id),
    })
    if (!id) {
      if (method === 'GET') return ok(countryStore.map(withCount))
      if (countryStore.some((item) => item.code === save.code))
        conflict('Страна с таким кодом уже есть')
      const created = {
        id: crypto.randomUUID(),
        code: save.code!,
        names: save.names,
        coverVersion: null,
        visible: save.visible ?? true,
        defaultCountry: false,
      }
      countryStore.push(created)
      return ok(withCount(created))
    }
    const item = countryStore.find((entry) => entry.id === id) ?? notFound()
    if (action === '/cover') {
      item.coverVersion = method === 'PUT' ? Date.now() : null
    } else if (action === '/default') {
      if (!item.visible) conflict('Скрытую страну нельзя сделать основной')
      countryStore.forEach((entry) => (entry.defaultCountry = entry.id === id))
    } else if (action === '/visibility') {
      const { visible } = body as { visible: boolean }
      if (!visible && item.defaultCountry) conflict('Основную страну нельзя скрыть')
      item.visible = visible
    } else if (method === 'PUT') {
      Object.assign(item, {
        code: save.code,
        names: save.names,
        visible: save.visible ?? item.visible,
      })
    } else if (method === 'DELETE') {
      if (item.defaultCountry) conflict('Основную страну нельзя удалить')
      inUse(withCount(item).materialsCount)
      countryStore.splice(countryStore.indexOf(item), 1)
      return ok()
    }
    return ok(withCount(item))
  }

  if (path.startsWith('/api/v1/topic-requests')) {
    const [, , , , id, action] = path.split('/')
    if (method === 'GET') return ok(topicRequests)
    if (!id) {
      const { name, language, comment, materialId } = body as TopicRequestCreate
      const created: TopicRequest = {
        id: crypto.randomUUID(),
        name,
        language,
        comment: comment ?? null,
        status: 'NEW',
        requestedBy: 'Данияр Садыков',
        materialId: materialId ?? null,
        materialTitle: null,
        createdAt: new Date().toISOString(),
      }
      topicRequests = [...topicRequests, created]
      return ok(created)
    }
    const result =
      action === 'approve' ? handleDictionaryRequest('POST', '/api/v1/categories', {}, body) : ok()
    topicRequests = topicRequests.filter((item) => item.id !== id)
    return result
  }

  const categoryMatch = path.match(/^\/api\/v1\/categories(?:\/([^/]+))?(\/visibility|\/cover)?$/)
  if (categoryMatch) {
    const [, id, action] = categoryMatch
    const withCount = (item: (typeof categoryStore)[number]): DictionaryCategory => ({
      ...item,
      materialsCount: count((m) => m.categoryIds.includes(item.id)),
    })
    if (!id) {
      if (method === 'GET') return ok(categoryStore.map(withCount))
      if (categoryStore.some((item) => item.slug === save.slug))
        conflict('Тема с таким адресом уже есть')
      const created = {
        id: crypto.randomUUID(),
        slug: save.slug!,
        names: save.names,
        descriptions: save.descriptions ?? {},
        coverVersion: null,
        visible: save.visible ?? true,
      }
      categoryStore.push(created)
      return ok(withCount(created))
    }
    const item = categoryStore.find((entry) => entry.id === id) ?? notFound()
    if (action === '/cover') {
      item.coverVersion = method === 'PUT' ? Date.now() : null
    } else if (action) {
      item.visible = (body as { visible: boolean }).visible
    } else if (method === 'PUT') {
      Object.assign(item, {
        slug: save.slug,
        names: save.names,
        descriptions: save.descriptions ?? {},
        visible: save.visible ?? item.visible,
      })
    } else if (method === 'DELETE') {
      inUse(withCount(item).materialsCount)
      categoryStore.splice(categoryStore.indexOf(item), 1)
      return ok()
    }
    return ok(withCount(item))
  }

  const languageMatch = path.match(/^\/api\/v1\/original-languages(?:\/([^/]+))?(\/visibility)?$/)
  if (languageMatch) {
    const [, code, action] = languageMatch
    const withCount = (item: (typeof languageStore)[number]): DictionaryLanguage => ({
      ...item,
      materialsCount: count((m) => m.originalLanguageCode === item.code),
    })
    if (!code) {
      if (method === 'GET') return ok(languageStore.map(withCount))
      if (languageStore.some((item) => item.code === save.code)) conflict('Такой язык уже есть')
      const created = {
        code: save.code!,
        names: save.names,
        main: false,
        visible: save.visible ?? true,
      }
      languageStore.push(created)
      return ok(withCount(created))
    }
    const item = languageStore.find((entry) => entry.code === code) ?? notFound()
    if (item.main && method !== 'GET') conflict('Основные языки менять нельзя')
    if (action) {
      item.visible = (body as { visible: boolean }).visible
    } else if (method === 'PUT') {
      if (save.code && save.code !== item.code) {
        if (languageStore.some((entry) => entry.code === save.code)) conflict('Такой язык уже есть')
        item.code = save.code
      }
      Object.assign(item, { names: save.names, visible: save.visible ?? item.visible })
    } else if (method === 'DELETE') {
      inUse(withCount(item).materialsCount)
      languageStore.splice(languageStore.indexOf(item), 1)
      return ok()
    }
    return ok(withCount(item))
  }

  return { handled: false }
}
