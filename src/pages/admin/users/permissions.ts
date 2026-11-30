import { ELEVATED_PERMISSIONS } from '@/features/auth/permissions'
import type { Permission } from '@/features/auth/types'

export const BASIC_PERMISSIONS: Permission[] = [
  'MATERIAL_EDIT',
  'MATERIAL_SUBMIT',
  'REQUEST_HISTORY_VIEW',
  'USER_MANAGE',
]

export const PERMISSIONS: Permission[] = [...BASIC_PERMISSIONS, ...ELEVATED_PERMISSIONS]
