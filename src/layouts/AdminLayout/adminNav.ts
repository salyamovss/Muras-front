import type { Permission, Role } from '@/features/auth/types'

export interface AdminNavItem {
  to: string
  label: string
  end?: boolean
  permission?: Permission
}

export const adminPaths = {
  dashboard: '/admin',
  login: '/admin/login',
  myMaterials: '/admin/materials',
  newMaterial: '/admin/materials/new',
  material: (id: string) => `/admin/materials/${id}`,
  editMaterial: (id: string) => `/admin/materials/${id}/edit`,
  myRequests: '/admin/requests',
  review: '/admin/review',
  allMaterials: '/admin/all',
  published: '/admin/published',
  archive: '/admin/archive',
  users: '/admin/users',
  dictionaries: '/admin/dictionaries',
  storage: '/admin/storage',
  recommendations: '/admin/recommendations',
  messages: '/admin/messages',
  supportRequests: '/admin/support-requests',
  supportRequest: (id: string) => `/admin/support-requests/${id}`,
  notifications: '/admin/notifications',
}

export const adminNav: Record<Role, AdminNavItem[]> = {
  ADMIN: [
    { to: adminPaths.dashboard, label: 'admin.nav.dashboard', end: true },
    { to: adminPaths.myMaterials, label: 'admin.nav.myMaterials', end: true },
    { to: adminPaths.newMaterial, label: 'admin.nav.createMaterial', permission: 'MATERIAL_EDIT' },
    {
      to: adminPaths.myRequests,
      label: 'admin.nav.myRequests',
      permission: 'REQUEST_HISTORY_VIEW',
    },
    { to: adminPaths.users, label: 'admin.nav.users', permission: 'USER_MANAGE' },
    {
      to: adminPaths.recommendations,
      label: 'admin.nav.recommendations',
      permission: 'RECOMMENDATION_MANAGE',
    },
    {
      to: adminPaths.dictionaries,
      label: 'admin.nav.dictionaries',
      permission: 'DICTIONARY_MANAGE',
    },
    { to: adminPaths.storage, label: 'admin.nav.storage', permission: 'STORAGE_VIEW' },
    { to: adminPaths.messages, label: 'admin.nav.messages' },
  ],
  SUPERADMIN: [
    { to: adminPaths.dashboard, label: 'admin.nav.dashboard', end: true },
    { to: adminPaths.review, label: 'admin.nav.publicationRequests' },
    { to: adminPaths.allMaterials, label: 'admin.nav.allMaterials' },
    { to: adminPaths.published, label: 'admin.nav.published' },
    { to: adminPaths.archive, label: 'admin.nav.archive' },
    {
      to: adminPaths.recommendations,
      label: 'admin.nav.recommendations',
      permission: 'RECOMMENDATION_MANAGE',
    },
    { to: adminPaths.users, label: 'admin.nav.users', permission: 'USER_MANAGE' },
    {
      to: adminPaths.dictionaries,
      label: 'admin.nav.dictionaries',
      permission: 'DICTIONARY_MANAGE',
    },
    { to: adminPaths.storage, label: 'admin.nav.storage', permission: 'STORAGE_VIEW' },
    { to: adminPaths.messages, label: 'admin.nav.messages' },
    { to: adminPaths.supportRequests, label: 'admin.nav.supportRequests' },
  ],
}
