import type {
  AdminMaterial,
  MaterialSaveRequest,
  MaterialStatus,
  ReviewRequest,
} from '@/features/admin-materials/types'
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
    permissions: ['MATERIAL_EDIT', 'MATERIAL_SUBMIT', 'REQUEST_HISTORY_VIEW', 'USER_MANAGE'],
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
  fromPublic(m, index === 1 ? 'DELETE_REQUESTED' : 'PUBLISHED'),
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
    translations: [publicFixtures[0].translations[1]],
    source: null,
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
    requestReason: null,
    decision: 'REJECTED',
    decidedById: users[1].id,
    decidedByUsername: users[1].username,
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
    requestReason: 'Правообладатель попросил убрать запись до конца года.',
    decision: 'PENDING',
    decidedById: null,
    decidedByUsername: null,
    decisionComment: null,
    requestedAt: '2026-11-25T08:30:00Z',
    decidedAt: null,
  },
]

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
    requestReason: reason,
    decision: 'PENDING',
    decidedById: null,
    decidedByUsername: null,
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
    if (!user) throw new ApiError(401, { message: 'Invalid username or password' })
    return ok({ accessToken: `mock-${user.username}`, refreshToken: `refresh-${user.username}` })
  }
  if (path === '/auth/refresh' || path === '/auth/logout') return ok(tokenStorage.get())
  if (path === '/auth/me') return ok(requireUser())

  if (path === '/auth/register' && method === 'POST') {
    const request = body as CreateUserRequest
    if (users.some((u) => u.username === request.username)) {
      throw new ApiError(409, { message: 'Пользователь с таким логином уже есть' })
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
    const { recipientIds } = body as { recipientIds: string[] }
    const chosen = recipientIds.length
      ? recipients.filter((u) => recipientIds.includes(u.id))
      : recipients
    return ok({
      sentTo: chosen.filter((u) => u.email).map((u) => u.id),
      withoutEmail: chosen.filter((u) => !u.email).map((u) => u.id),
    })
  }

  const base = '/api/v1/catalog/materials'
  if (!path.startsWith(base)) return { handled: false }
  const user = requireUser()

  if (method === 'GET' && (path === base || path === `${base}/my`)) {
    const page = Number(query.page ?? 0)
    const size = Number(query.size ?? 20)
    const search = String(query.search ?? '').toLowerCase()
    const items = store
      .filter((m) => path === base || m.createdById === user.id)
      .filter((m) => !query.status || m.materialStatus === query.status)
      .filter((m) => !query.materialTypeCode || m.materialTypeCode === query.materialTypeCode)
      .filter((m) => !search || m.translations.some((t) => t.title.toLowerCase().includes(search)))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    return ok({
      content: items.slice(page * size, page * size + size),
      page: {
        number: page,
        size,
        totalElements: items.length,
        totalPages: Math.ceil(items.length / size),
      },
    })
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
      store.splice(store.indexOf(material), 1)
      return ok(material)
    case 'POST /deletion-request/reject':
      decide(material, 'REJECTED', reason)
      setStatus(material, 'PUBLISHED')
      return ok(material)
    case 'GET /review': {
      const review = reviews.find((r) => r.materialId === material.id)
      if (!review) throw new ApiError(404, { message: 'No review requests' })
      return ok(review)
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

  const fileMatch = rest.match(/^\/files\/([^/]+)$/)
  if (method === 'DELETE' && fileMatch) {
    material.files = material.files?.filter((f) => f.id !== fileMatch[1])
    return ok()
  }

  return { handled: false }
}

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
