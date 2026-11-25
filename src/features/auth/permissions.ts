import type { Permission, Role, User } from './types'

const ROLE_DEFAULTS: Record<Role, Permission[]> = {
  SUPERADMIN: ['MATERIAL_EDIT', 'MATERIAL_SUBMIT', 'REQUEST_HISTORY_VIEW', 'USER_MANAGE'],
  ADMIN: ['MATERIAL_EDIT', 'MATERIAL_SUBMIT', 'REQUEST_HISTORY_VIEW'],
}

export function defaultPermissions(role: Role) {
  return ROLE_DEFAULTS[role]
}

export function hasPermission(user: User | undefined, permission: Permission) {
  if (!user) return false
  return (user.permissions ?? ROLE_DEFAULTS[user.role]).includes(permission)
}
