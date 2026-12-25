import type { SupportRequest } from '@/features/support/types'
import type { PermissionTemplate } from '@/features/permission-templates/types'
import type {
  AdminMaterial,
  MaterialSaveRequest,
  MaterialStatus,
  ReviewRemark,
  ReviewRequest,
  ReviewRequestListItem,
} from '@/features/admin-materials/types'
import type { AdminNotification, NotificationType } from '@/features/notifications/types'
import { tokenStorage } from '@/features/auth/tokenStorage'
import { defaultPermissions } from '@/features/auth/permissions'
import type { User } from '@/features/auth/types'
import type { CreateUserRequest } from '@/features/users/types'
import type {
  FileRole,
  MaterialFile,
  MaterialTypeCode,
  PublicMaterial,
} from '@/features/materials/types'
import { ApiError, type Query } from '../http'
import { materials as publicFixtures } from './fixtures'

export const users: User[] = [
  {
    id: '60000000-0000-4000-8000-000000000001',
    username: 'admin',
    fullName: 'Данияр Садыков',
    email: 'd.sadykov@example.org',
    role: 'ADMIN',
    permissions: ['MATERIAL_EDIT', 'MATERIAL_SUBMIT', 'REQUEST_HISTORY_VIEW'],
    enabled: true,
    createdAt: '2026-09-01T09:00:00Z',
  },
  {
    id: '60000000-0000-4000-8000-000000000003',
    username: 'bekzat',
    fullName: 'Бекзат Осмонов',
    email: 'b.osmonov@example.org',
    role: 'ADMIN',
    permissions: ['MATERIAL_EDIT'],
    enabled: true,
    createdAt: '2026-10-14T09:00:00Z',
  },
  {
    id: '60000000-0000-4000-8000-000000000004',
    username: 'gulnara',
    fullName: 'Гульнара Токтосунова',
    email: 'g.toktosunova@example.org',
    role: 'ADMIN',
    permissions: ['MATERIAL_EDIT', 'MATERIAL_SUBMIT', 'REQUEST_HISTORY_VIEW'],
    enabled: false,
    createdAt: '2026-09-20T09:00:00Z',
  },
  {
    id: '60000000-0000-4000-8000-000000000002',
    username: 'superadmin',
    fullName: 'Айдана Исмаилова',
    email: 'a.ismailova@example.org',
    role: 'SUPERADMIN',
    permissions: [
      'MATERIAL_EDIT',
      'MATERIAL_SUBMIT',
      'REQUEST_HISTORY_VIEW',
      'USER_MANAGE',
      'DICTIONARY_MANAGE',
      'RECOMMENDATION_MANAGE',
      'STORAGE_VIEW',
    ],
    enabled: true,
    createdAt: '2026-09-01T09:00:00Z',
  },
]

const [admin] = users

function fromPublic(material: PublicMaterial, status: MaterialStatus = 'PUBLISHED'): AdminMaterial {
  return {
    ...material,
    materialStatus: status,
    originalLanguageCode: material.originalLanguageCode ?? 'ky',
    createdById: admin.id,
    createdByUsername: admin.username,
    createdAt: material.publishedAt ?? new Date().toISOString(),
    updatedAt: material.publishedAt ?? new Date().toISOString(),
    publishedAt: status === 'PUBLISHED' ? material.publishedAt : null,
  }
}

export const store: AdminMaterial[] = publicFixtures.map((m, index) =>
  fromPublic(m, index === 1 ? 'DELETE_REQUESTED' : index === 5 ? 'ARCHIVED' : 'PUBLISHED'),
)

store.unshift(
  {
    ...fromPublic(publicFixtures[2], 'PENDING_REVIEW'),
    id: '70000000-0000-4000-8000-000000000001',
    slug: null,
    translations: publicFixtures[2].translations.map((t) => ({ ...t, keywords: 'оймо, шырдак' })),
    updatedAt: '2026-11-25T10:24:00Z',
  },
  {
    ...fromPublic(publicFixtures[3], 'REJECTED'),
    id: '70000000-0000-4000-8000-000000000002',
    slug: null,
    updatedAt: '2026-11-24T15:10:00Z',
  },
  {
    ...fromPublic(publicFixtures[0], 'DRAFT'),
    id: '70000000-0000-4000-8000-000000000003',
    slug: null,
    materialTypeCode: null,
    files: [],
    translations: [{ ...publicFixtures[0].translations[1], source: null }],
    updatedAt: '2026-11-23T12:40:00Z',
  },
)

const reviews: ReviewRequest[] = [
  {
    id: '80000000-0000-4000-8000-000000000001',
    materialId: '70000000-0000-4000-8000-000000000002',
    requestType: 'PUBLISH',
    requestedById: admin.id,
    requestedByUsername: admin.username,
    requestedByName: admin.fullName,
    requestReason: null,
    decision: 'REJECTED',
    decidedById: users[3].id,
    decidedByUsername: users[3].username,
    decidedByName: users[3].fullName,
    decisionComment: 'Добавьте источник записи и уточните год съёмки.',
    requestedAt: '2026-11-23T09:00:00Z',
    decidedAt: '2026-11-24T15:10:00Z',
  },
  {
    id: '80000000-0000-4000-8000-000000000002',
    materialId: store[4].id,
    requestType: 'DELETE',
    requestedById: admin.id,
    requestedByUsername: admin.username,
    requestedByName: admin.fullName,
    requestReason: 'Правообладатель попросил убрать запись до конца года.',
    decision: 'PENDING',
    decidedById: null,
    decidedByUsername: null,
    decidedByName: null,
    decisionComment: null,
    requestedAt: '2026-11-25T08:30:00Z',
    decidedAt: null,
  },
  {
    id: '80000000-0000-4000-8000-000000000003',
    materialId: '70000000-0000-4000-8000-000000000001',
    requestType: 'PUBLISH',
    requestedById: admin.id,
    requestedByUsername: admin.username,
    requestedByName: admin.fullName,
    requestReason: null,
    decision: 'PENDING',
    decidedById: null,
    decidedByUsername: null,
    decidedByName: null,
    decisionComment: null,
    requestedAt: '2026-11-25T10:24:00Z',
    decidedAt: null,
  },
]

const remarks: ReviewRemark[] = [
  {
    id: '90000000-0000-4000-8000-000000000001',
    reviewRequestId: '80000000-0000-4000-8000-000000000001',
    versionCode: 'en',
    text: 'Название переведено дословно, лучше оставить «Shyrdak».',
    createdById: users[3].id,
    createdByName: users[3].fullName,
    createdAt: '2026-11-24T15:05:00Z',
  },
  {
    id: '90000000-0000-4000-8000-000000000002',
    reviewRequestId: '80000000-0000-4000-8000-000000000001',
    versionCode: null,
    text: 'Не указан источник записи.',
    createdById: users[3].id,
    createdByName: users[3].fullName,
    createdAt: '2026-11-24T15:06:00Z',
  },
]

const withRemarks = (review: ReviewRequest): ReviewRequest => ({
  ...review,
  remarks: remarks.filter((r) => r.reviewRequestId === review.id),
})

function listItem(review: ReviewRequest): ReviewRequestListItem | null {
  const material = store.find((m) => m.id === review.materialId)
  if (!material) return null
  return {
    id: review.id,
    materialId: material.id,
    materialTitles: Object.fromEntries(material.translations.map((t) => [t.languageCode, t.title])),
    materialTypeCode: material.materialTypeCode,
    materialStatus: material.materialStatus,
    requestType: review.requestType,
    decision: review.decision,
    requestedById: review.requestedById,
    requestedByName: review.requestedByName,
    requestReason: review.requestReason,
    decidedByName: review.decidedByName,
    decisionComment: review.decisionComment,
    remarksCount: remarks.filter((r) => r.reviewRequestId === review.id).length,
    requestedAt: review.requestedAt,
    decidedAt: review.decidedAt,
  }
}

function page<T>(items: T[], query: Query, defaultSize = 20) {
  const number = Number(query.page ?? 0)
  const size = Number(query.size ?? defaultSize)
  return {
    content: items.slice(number * size, number * size + size),
    page: {
      number,
      size,
      totalElements: items.length,
      totalPages: Math.ceil(items.length / size),
    },
  }
}

function sortMaterials(items: AdminMaterial[], sort: unknown, lang: unknown) {
  const title = (m: AdminMaterial) =>
    m.translations.find((t) => t.languageCode === (lang ?? 'ru'))?.title ?? ''
  return [...items].sort((a, b) => {
    switch (sort) {
      case 'TITLE':
        return title(a).localeCompare(title(b))
      case 'NEWEST':
        return b.createdAt.localeCompare(a.createdAt)
      case 'OLDEST':
        return a.createdAt.localeCompare(b.createdAt)
      default:
        return b.updatedAt.localeCompare(a.updatedAt)
    }
  })
}

export function currentUser() {
  const token = tokenStorage.get()?.accessToken
  return users.find((user) => token === `mock-${user.username}`)
}

function requireUser() {
  const user = currentUser()
  if (!user) throw new ApiError(401, { message: 'Authentication required or token invalid' })
  return user
}

function find(id: string) {
  const material = store.find((m) => m.id === id)
  if (!material) throw new ApiError(404, { message: 'Material Not Found' })
  return material
}

function setStatus(material: AdminMaterial, status: MaterialStatus) {
  material.materialStatus = status
  material.updatedAt = new Date().toISOString()
  if (status === 'PUBLISHED') {
    material.publishedAt ??= material.updatedAt
    material.slug ??= slugify(material.translations.find((t) => t.languageCode === 'en')?.title)
  }
}

function slugify(value = 'material') {
  return `${value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}-${Date.now() % 10000}`
}

function pushReview(
  material: AdminMaterial,
  type: ReviewRequest['requestType'],
  reason: string | null,
) {
  const user = requireUser()
  reviews.unshift({
    id: crypto.randomUUID(),
    materialId: material.id,
    requestType: type,
    requestedById: user.id,
    requestedByUsername: user.username,
    requestedByName: user.fullName,
    requestReason: reason,
    decision: 'PENDING',
    decidedById: null,
    decidedByUsername: null,
    decidedByName: null,
    decisionComment: null,
    requestedAt: new Date().toISOString(),
    decidedAt: null,
  })
}

function decide(
  material: AdminMaterial,
  decision: 'APPROVED' | 'REJECTED',
  comment: string | null,
) {
  const user = requireUser()
  const review = reviews.find((r) => r.materialId === material.id && r.decision === 'PENDING')
  if (!review) return
  Object.assign(review, {
    decision,
    decisionComment: comment,
    decidedById: user.id,
    decidedByUsername: user.username,
    decidedByName: user.fullName,
    decidedAt: new Date().toISOString(),
  })
}

function apply(material: AdminMaterial, body: MaterialSaveRequest) {
  Object.assign(material, body, { updatedAt: new Date().toISOString() })
}

const TYPE_BY_MIME: [RegExp, MaterialTypeCode][] = [
  [/pdf/, 'PDF'],
  [/^image\//, 'IMAGE'],
  [/^audio\//, 'AUDIO'],
  [/^video\//, 'VIDEO'],
]

let supportEmail: string | null = null
export const siteContacts = {
  email: null as string | null,
  phone: '+996 555 000 000' as string | null,
  address: { ky: 'Бишкек ш.', ru: 'г. Бишкек', en: 'Bishkek' } as Record<string, string | null>,
}
export const currentSupportEmail = () => supportEmail
export const sitePages: Record<string, Record<string, unknown>> = {}

const supportRequests: SupportRequest[] = [
  {
    id: 'sr-1',
    name: 'Асель',
    email: 'asel@example.com',
    message: 'Хочу передать старые фотографии села. Их около сорока, есть подписи на обороте.',
    language: 'ru',
    status: 'NEW',
    createdAt: '2026-11-30T09:12:00Z',
    processedAt: null,
    replyCount: 0,
    replies: [],
  },
]

export function handleAdminRequest(
  method: string,
  path: string,
  query: Query = {},
  body: unknown,
): { handled: true; data: unknown } | { handled: false } {
  const ok = (data: unknown = undefined) => ({ handled: true as const, data })

  if (path === '/auth/login' && method === 'POST') {
    const { username } = body as { username: string }
    const user = users.find((u) => u.username === username)
    if (!user) throw new ApiError(401, { code: 'BAD_CREDENTIALS' })
    return ok({ accessToken: `mock-${user.username}`, refreshToken: `refresh-${user.username}` })
  }
  if (path === '/auth/refresh' || path === '/auth/logout') return ok(tokenStorage.get())
  if (path === '/auth/me' && method === 'PATCH') {
    const user = requireUser()
    Object.assign(user, body as { fullName: string; email: string })
    return ok(user)
  }
  if (path === '/auth/me/password' && method === 'POST') {
    const { currentPassword } = body as { currentPassword: string }
    if (!currentPassword) throw new ApiError(400, { code: 'WRONG_PASSWORD' })
    return ok(tokenStorage.get())
  }
  if (path === '/auth/me') return ok(requireUser())

  if (path === '/api/v1/catalog/translations/status') return ok({ enabled: true })
  if (path === '/api/v1/catalog/translations' && method === 'POST') {
    const { targetLanguages, texts } = body as {
      targetLanguages: string[]
      texts: Record<string, string>
    }
    const translations = Object.fromEntries(
      targetLanguages.map((code) => [
        code,
        Object.fromEntries(
          Object.entries(texts).map(([field, text]) => [field, `[${code}] ${text}`]),
        ),
      ]),
    )
    return ok({ translations })
  }

  if (path === '/auth/register' && method === 'POST') {
    const request = body as CreateUserRequest
    if (users.some((u) => u.username === request.username)) {
      throw new ApiError(400, { code: 'USERNAME_TAKEN' })
    }
    const created: User = {
      id: crypto.randomUUID(),
      username: request.username,
      fullName: request.fullName,
      email: request.email,
      role: request.role,
      permissions: request.permissions ?? defaultPermissions(request.role),
      enabled: true,
      createdAt: new Date().toISOString(),
    }
    users.push(created)
    return ok(created)
  }

  if (path === '/users' && method === 'GET') return ok(users)
  const userMatch = path.match(/^\/users\/([^/]+)(\/access|\/enabled|\/password)?$/)
  if (userMatch) {
    const current = requireUser()
    const target = users.find((u) => u.id === userMatch[1])
    if (!target) throw new ApiError(404, { message: 'User not found' })
    const action = userMatch[2]
    if (target.id === current.id && (action === '/access' || action === '/enabled')) {
      throw new ApiError(400, { message: 'Нельзя менять собственную роль и доступ' })
    }
    if (action === '/password') return ok()
    Object.assign(target, body)
    return ok(target)
  }

  if (path.startsWith('/api/v1/support-requests')) {
    requireUser()
    if (path.endsWith('/new-count')) {
      return ok({ count: supportRequests.filter((r) => r.status === 'NEW').length })
    }
    const match = path.match(/^\/api\/v1\/support-requests\/([^/]+)(\/status|\/replies)?$/)
    if (!match) {
      const status = query?.status
      const items = supportRequests.filter((r) => !status || r.status === status)
      return ok({ content: items, number: 0, size: 20, totalElements: items.length, totalPages: 1 })
    }
    const item = supportRequests.find((r) => r.id === match[1])
    if (!item) throw new ApiError(404, { message: 'Support request not found' })
    if (method === 'DELETE') {
      supportRequests.splice(supportRequests.indexOf(item), 1)
      return ok()
    }
    if (match[2] === '/status') item.status = (body as { status: 'NEW' | 'PROCESSED' }).status
    if (match[2] === '/replies') {
      item.status = 'PROCESSED'
      item.replies.push({
        id: crypto.randomUUID(),
        subject: 'Ответ на ваше обращение',
        text: 'Ответ отправлен',
        attachmentNames: [],
        sentBy: 'superadmin',
        sentAt: new Date().toISOString(),
      })
    }
    item.replyCount = item.replies.length
    return ok(item)
  }

  if (path === '/api/v1/settings/support/qr') {
    requireUser()
    return ok({ qrVersion: null })
  }

  const pageMatch = path.match(/^\/api\/v1\/settings\/pages\/(\w+)$/)
  if (pageMatch && method === 'PUT') {
    requireUser()
    sitePages[pageMatch[1]] = body as Record<string, unknown>
    return ok(sitePages[pageMatch[1]])
  }

  if (path === '/api/v1/settings/contacts') {
    requireUser()
    if (method === 'PUT') {
      const next = body as typeof siteContacts
      Object.assign(siteContacts, next)
      supportEmail = next.email
    }
    return ok({ ...siteContacts, email: supportEmail })
  }

  if (path === '/api/v1/settings/support') {
    requireUser()
    if (method === 'PUT') {
      const { email } = body as { email: string }
      supportEmail = email || null
    }
    return ok({
      email: supportEmail,
      defaultEmail: null,
      recipients: supportEmail
        ? [supportEmail]
        : users.filter((u) => u.role === 'SUPERADMIN' && u.email).map((u) => u.email),
    })
  }

  if (path.startsWith('/api/v1/messages')) {
    const sender = requireUser()
    const recipients = users.filter((u) =>
      sender.role === 'SUPERADMIN' ? u.id !== sender.id && u.enabled : u.role === 'SUPERADMIN',
    )
    if (method === 'GET') {
      return ok(
        recipients.map(({ id, username, fullName, role, email }) => ({
          id,
          username,
          fullName,
          role,
          hasEmail: Boolean(email),
        })),
      )
    }
    // the multipart body carries the message as a Blob, which can't be read synchronously here
    const recipientIds =
      body instanceof FormData ? [] : (body as { recipientIds: string[] }).recipientIds
    const chosen = recipientIds.length
      ? recipients.filter((u) => recipientIds.includes(u.id))
      : recipients
    return ok({
      sentTo: chosen.filter((u) => u.email).map((u) => u.id),
      withoutEmail: chosen.filter((u) => !u.email).map((u) => u.id),
    })
  }

  if (method === 'GET' && path.startsWith('/api/v1/catalog/review-requests')) {
    const me = requireUser()
    const mine = path.endsWith('/my')
    const search = String(query.search ?? '').toLowerCase()
    const items = reviews
      .filter((r) => (mine ? r.requestedById === me.id : true))
      .filter((r) => !query.requestedById || r.requestedById === query.requestedById)
      .filter((r) => !query.type || r.requestType === query.type)
      .filter((r) => !query.decision || r.decision === query.decision)
      .map(listItem)
      .filter((item): item is ReviewRequestListItem => item !== null)
      .filter((item) => !query.materialTypeCode || item.materialTypeCode === query.materialTypeCode)
      .filter(
        (item) =>
          !search ||
          Object.values(item.materialTitles).some((title) => title?.toLowerCase().includes(search)),
      )
      .sort((a, b) =>
        query.oldestFirst
          ? a.requestedAt.localeCompare(b.requestedAt)
          : b.requestedAt.localeCompare(a.requestedAt),
      )
    return ok(page(items, query))
  }

  if (path === '/api/v1/public/recommendations' && method === 'GET') {
    const published = publishedMaterials()
    const chosen = recommendedIds
      .map((id) => published.find((m) => m.id === id))
      .filter((m) => m !== undefined)
    const list = chosen.length
      ? chosen
      : [...published].sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''))
    return ok(list.slice(0, Number(query.limit ?? 8)))
  }

  if (path.startsWith('/api/v1/permission-templates')) {
    requireUser()
    const id = path.split('/')[4]
    if (method === 'GET') return ok(templates)
    if (method === 'DELETE') {
      templates = templates.filter((item) => item.id !== id)
      return ok()
    }
    const saved = {
      ...(body as Omit<PermissionTemplate, 'id' | 'updatedAt'>),
      id: id ?? crypto.randomUUID(),
      updatedAt: new Date().toISOString(),
    }
    templates = id
      ? templates.map((item) => (item.id === id ? saved : item))
      : [...templates, saved]
    return ok(saved)
  }

  if (path === '/api/v1/recommendations') {
    if (!requireUser().permissions?.includes('RECOMMENDATION_MANAGE')) {
      throw new ApiError(403, { code: 'ACCESS_DENIED' })
    }
    if (method === 'PUT') recommendedIds = [...(body as { materialIds: string[] }).materialIds]
    return ok(recommendedIds.map((id) => store.find((m) => m.id === id)).filter(Boolean))
  }

  if (path.startsWith('/api/v1/notifications')) {
    const user = requireUser()
    const mine = notificationsFor(user)
    if (method === 'GET' && path === '/api/v1/notifications/unread-count') {
      return ok({ count: mine.filter((n) => !n.read).length })
    }
    if (method === 'GET') return ok(page(mine, query, 10))
    if (path.endsWith('/read-all')) mine.forEach((n) => (n.read = true))
    else mine.forEach((n) => n.id === path.split('/')[4] && (n.read = true))
    return ok()
  }

  if (path.startsWith('/api/v1/storage/')) {
    if (requireUser().role !== 'SUPERADMIN') throw new ApiError(403, { code: 'ACCESS_DENIED' })
    const id = path.startsWith('/api/v1/storage/materials/') ? path.split('/').pop() : null
    const index = store.findIndex((m) => m.id === id)
    if (index >= 0) store.splice(index, 1)
    return ok({ materials: id ? 1 : 2, files: id ? 2 : 5, freedBytes: id ? 1.8 * GB : 0.9 * GB })
  }

  if (method === 'GET' && path === '/api/v1/storage') {
    if (!requireUser().permissions?.includes('STORAGE_VIEW')) {
      throw new ApiError(403, { code: 'ACCESS_DENIED' })
    }
    return ok(storageUsage())
  }

  const base = '/api/v1/catalog/materials'
  if (!path.startsWith(base)) return { handled: false }
  const user = requireUser()

  if (method === 'GET' && (path === base || path === `${base}/my`)) {
    const search = String(query.search ?? '').toLowerCase()
    const items = store
      .filter((m) => path === base || m.createdById === user.id)
      .filter((m) => !query.createdById || m.createdById === query.createdById)
      .filter((m) => !query.status || m.materialStatus === query.status)
      .filter((m) => !query.materialTypeCode || m.materialTypeCode === query.materialTypeCode)
      .filter((m) => !search || m.translations.some((t) => t.title.toLowerCase().includes(search)))
    return ok(page(sortMaterials(items, query.sort, query.lang), query))
  }

  if (method === 'GET' && path === `${base}/stats`) {
    const own = store.filter((m) => user.role === 'SUPERADMIN' || m.createdById === user.id)
    const byStatus: Partial<Record<MaterialStatus, number>> = {}
    for (const m of own) byStatus[m.materialStatus] = (byStatus[m.materialStatus] ?? 0) + 1
    return ok({ byStatus, total: own.length })
  }

  if (method === 'POST' && path === `${base}/bulk-submit`) {
    const { materialIds } = body as { materialIds: string[] }
    const result = {
      submitted: [] as string[],
      failed: [] as { materialId: string; message: string }[],
    }
    for (const id of materialIds) {
      const material = store.find((m) => m.id === id)
      if (!material || !material.files?.some((f) => f.fileRole === 'PRIMARY')) {
        result.failed.push({ materialId: id, message: 'Загрузите основной файл' })
        continue
      }
      pushReview(material, 'PUBLISH', null)
      setStatus(material, 'PENDING_REVIEW')
      result.submitted.push(id)
    }
    return ok(result)
  }

  if (method === 'POST' && path === base) {
    const now = new Date().toISOString()
    const material: AdminMaterial = {
      id: crypto.randomUUID(),
      slug: null,
      materialStatus: 'DRAFT',
      materialTypeCode: null,
      files: [],
      createdById: user.id,
      createdByUsername: user.username,
      publishedAt: null,
      createdAt: now,
      updatedAt: now,
      ...(body as MaterialSaveRequest),
    }
    store.unshift(material)
    return ok(material)
  }

  const match = path.slice(base.length).match(/^\/([^/]+)(\/.*)?$/)
  if (!match) return { handled: false }
  const material = find(match[1])
  const rest = match[2] ?? ''
  const reason = (body as { reason?: string } | undefined)?.reason ?? null

  switch (`${method} ${rest}`) {
    case 'GET ':
      return ok(material)
    case 'PUT ':
      apply(material, body as MaterialSaveRequest)
      return ok(material)
    case 'DELETE ':
      store.splice(store.indexOf(material), 1)
      return ok()
    case 'POST /submit':
      pushReview(material, 'PUBLISH', null)
      setStatus(material, 'PENDING_REVIEW')
      return ok(material)
    case 'POST /approve':
      decide(material, 'APPROVED', null)
      setStatus(material, 'PUBLISHED')
      return ok(material)
    case 'POST /reject':
      decide(material, 'REJECTED', reason)
      setStatus(material, 'REJECTED')
      return ok(material)
    case 'POST /deletion-request':
      pushReview(material, 'DELETE', reason)
      setStatus(material, 'DELETE_REQUESTED')
      return ok(material)
    case 'POST /deletion-request/approve':
      decide(material, 'APPROVED', null)
      setStatus(material, 'ARCHIVED')
      return ok(material)
    case 'POST /unpublish':
      if (material.materialStatus === 'DELETE_REQUESTED') decide(material, 'APPROVED', null)
      setStatus(material, 'ARCHIVED')
      return ok(material)
    case 'POST /restore':
      setStatus(material, 'PUBLISHED')
      return ok(material)
    case 'POST /return-to-author':
      setStatus(material, 'DRAFT')
      return ok(material)
    case 'POST /deletion-request/reject':
      decide(material, 'REJECTED', reason)
      setStatus(material, 'PUBLISHED')
      return ok(material)
    case 'GET /review': {
      const review = reviews.find((r) => r.materialId === material.id)
      if (!review) throw new ApiError(404, { message: 'No review requests' })
      return ok(withRemarks(review))
    }
    case 'GET /reviews':
      return ok(reviews.filter((r) => r.materialId === material.id).map(withRemarks))
    case 'GET /remarks': {
      const review = reviews.find(
        (r) => r.materialId === material.id && r.requestType === 'PUBLISH',
      )
      return ok(
        review && material.materialStatus !== 'PUBLISHED'
          ? remarks.filter((r) => r.reviewRequestId === review.id)
          : [],
      )
    }
    case 'POST /remarks': {
      const review = reviews.find((r) => r.materialId === material.id && r.decision === 'PENDING')
      if (!review) throw new ApiError(409, { code: 'REVIEW_NOT_ACTIVE' })
      const remark: ReviewRemark = {
        id: crypto.randomUUID(),
        reviewRequestId: review.id,
        ...(body as Pick<ReviewRemark, 'versionCode' | 'text'>),
        createdById: user.id,
        createdByName: user.fullName,
        createdAt: new Date().toISOString(),
      }
      remarks.push(remark)
      return ok(remark)
    }
    case 'POST /files': {
      const file = (body as FormData).get('file') as File
      const role = (query.role ?? 'PRIMARY') as FileRole
      const saved: MaterialFile = {
        id: crypto.randomUUID(),
        fileRole: role,
        originalFileName: file.name,
        contentType: file.type,
        sizeBytes: file.size,
        createdAt: new Date().toISOString(),
      }
      material.files = [
        ...(material.files ?? []).filter((f) => f.fileRole !== role || role === 'SUPPLEMENTARY'),
        saved,
      ]
      if (role === 'PRIMARY') {
        material.materialTypeCode = TYPE_BY_MIME.find(([re]) => re.test(file.type))?.[1] ?? null
      }
      return ok(saved)
    }
  }

  const remarkMatch = rest.match(/^\/remarks\/([^/]+)$/)
  if (method === 'DELETE' && remarkMatch) {
    remarks.splice(
      remarks.findIndex((r) => r.id === remarkMatch[1]),
      1,
    )
    return ok()
  }

  const typeOf = (file: MaterialFile) =>
    TYPE_BY_MIME.find(([re]) => re.test(file.contentType))?.[1] ?? null
  const promoteFirst = () => {
    const next = material.files?.find((f) => f.fileRole === 'SUPPLEMENTARY')
    if (next) next.fileRole = 'PRIMARY'
    material.materialTypeCode = next ? typeOf(next) : null
  }

  const fileMatch = rest.match(/^\/files\/([^/]+)$/)
  if (method === 'DELETE' && fileMatch) {
    const removed = material.files?.find((f) => f.id === fileMatch[1])
    material.files = material.files?.filter((f) => f.id !== fileMatch[1])
    if (removed?.fileRole === 'PRIMARY') promoteFirst()
    return ok()
  }

  const roleMatch = rest.match(/^\/files\/([^/]+)\/role$/)
  if (method === 'PUT' && roleMatch) {
    const file = material.files?.find((f) => f.id === roleMatch[1])
    const role = query.role as FileRole
    if (!file) return { handled: false }
    if (role === 'COVER' && !file.contentType.startsWith('image/')) {
      throw new ApiError(400, { code: 'IMAGE_TYPE_UNSUPPORTED', params: { formats: 'JPG, PNG' } })
    }
    const previous = file.fileRole
    for (const other of material.files ?? []) {
      if (other !== file && other.fileRole === role && role !== 'SUPPLEMENTARY') {
        other.fileRole = 'SUPPLEMENTARY'
      }
    }
    file.fileRole = role
    if (role === 'PRIMARY') material.materialTypeCode = typeOf(file)
    else if (previous === 'PRIMARY') promoteFirst()
    material.files = [...(material.files ?? [])]
    return ok(file)
  }

  return { handled: false }
}

let recommendedIds: string[] = []

let templates: PermissionTemplate[] = [
  {
    id: 'template-admin',
    name: 'Администратор',
    description: 'Создаёт материалы и отправляет их на проверку',
    permissions: ['MATERIAL_EDIT', 'MATERIAL_SUBMIT', 'REQUEST_HISTORY_VIEW'],
    updatedAt: '2026-11-30T09:00:00Z',
  },
]

export function publishedMaterials(): PublicMaterial[] {
  return store
    .filter((m) => m.materialStatus === 'PUBLISHED' || m.materialStatus === 'DELETE_REQUESTED')
    .map((m) => ({
      ...m,
      slug: m.slug ?? m.id,
      materialTypeCode: m.materialTypeCode ?? 'PDF',
      translations: m.translations.map((t) => ({ ...t, languageCode: t.languageCode })),
    }))
}

const GB = 1024 ** 3

const notificationsByUser = new Map<string, AdminNotification[]>()

function notificationsFor(user: User) {
  const existing = notificationsByUser.get(user.id)
  if (existing) return existing
  const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()
  const title = (index: number) =>
    store[index % store.length].translations.find((t) => t.languageCode === 'ru')?.title ?? null
  const sample: [NotificationType, number, boolean][] =
    user.role === 'SUPERADMIN'
      ? [
          ['REVIEW_REQUESTED', 12, false],
          ['DELETION_REQUESTED', 95, false],
          ['REVIEW_REQUESTED', 60 * 20, true],
        ]
      : [
          ['SUBMITTED', 2, false],
          ['PUBLISHED', 60 * 3, false],
          ['RETURNED', 60 * 26, false],
          ['PUBLISHED', 60 * 24 * 3, true],
        ]
  const list = sample.map(([type, minutes, read], index) => ({
    id: `notification-${user.id}-${index}`,
    type,
    materialId: store[index % store.length].id,
    materialTitle: title(index),
    topicName: null,
    actorName: 'Данияр Садыков',
    comment: type === 'RETURNED' ? 'Добавьте описание на кыргызском' : null,
    createdAt: minutesAgo(minutes),
    read,
  }))
  notificationsByUser.set(user.id, list)
  return list
}

function storageUsage() {
  const titles = (m: AdminMaterial) =>
    Object.fromEntries(m.translations.map((t) => [t.languageCode, t.title]))
  const sample = [
    { name: 'manas-epos-zapis-1995.mp4', type: 'video/mp4', size: 1.8 * GB },
    { name: 'komuz-koncert.mov', type: 'video/quicktime', size: 0.9 * GB },
    { name: 'akyn-aitysh.mp3', type: 'audio/mpeg', size: 0.21 * GB },
    { name: 'letopis-skan.pdf', type: 'application/pdf', size: 0.12 * GB },
    { name: 'oblozhka.jpg', type: 'image/jpeg', size: 0.004 * GB },
  ]
  const largestFiles = sample.map((file, index) => {
    const material = store[index % store.length]
    return {
      fileId: `storage-file-${index}`,
      materialId: material.id,
      materialTitles: titles(material),
      materialStatus: material.materialStatus,
      materialDeleted: index === 1,
      fileName: file.name,
      contentType: file.type,
      fileRole: file.type.startsWith('image/') ? 'COVER' : 'PRIMARY',
      sizeBytes: Math.round(file.size),
      createdAt: material.createdAt,
    }
  })
  const byType = [
    { type: 'VIDEO', bytes: Math.round(2.7 * GB), count: 2 },
    { type: 'AUDIO', bytes: Math.round(0.21 * GB), count: 1 },
    { type: 'PDF', bytes: Math.round(0.12 * GB), count: 1 },
    { type: 'IMAGE', bytes: Math.round(0.004 * GB), count: 1 },
    { type: 'OTHER', bytes: 0, count: 0 },
  ]
  const filesBytes = byType.reduce((sum, t) => sum + t.bytes, 0)
  return {
    disk: { totalBytes: 40 * GB, usedBytes: 12.5 * GB, freeBytes: 27.5 * GB, lowSpace: false },
    filesBytes,
    filesCount: byType.reduce((sum, t) => sum + t.count, 0),
    deletedMaterialsBytes: Math.round(0.9 * GB),
    databaseBytes: 48 * 1024 ** 2,
    byType,
    largestFiles,
  }
}
