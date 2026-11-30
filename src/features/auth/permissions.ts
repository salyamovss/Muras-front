import type { Permission, Role, User } from './types'

// Superadmin sections: only a superadmin can grant or take them away
export const ELEVATED_PERMISSIONS: Permission[] = [
  'DICTIONARY_MANAGE',
  'RECOMMENDATION_MANAGE',
  'STORAGE_VIEW',
]

const ROLE_DEFAULTS: Record<Role, Permission[]> = {
  SUPERADMIN: [
    'MATERIAL_EDIT',
    'MATERIAL_SUBMIT',
    'REQUEST_HISTORY_VIEW',
    'USER_MANAGE',
    ...ELEVATED_PERMISSIONS,
  ],
  ADMIN: ['MATERIAL_EDIT', 'MATERIAL_SUBMIT', 'REQUEST_HISTORY_VIEW'],
}

export function defaultPermissions(role: Role) {
  return ROLE_DEFAULTS[role]
}

export function hasPermission(user: User | undefined, permission: Permission) {
  if (!user) return false
  return (user.permissions ?? ROLE_DEFAULTS[user.role]).includes(permission)
}
