import type { Permission } from '@/features/auth/types'

export interface PermissionTemplate {
  id: string
  name: string
  description: string | null
  permissions: Permission[]
  updatedAt: string
}

export interface PermissionTemplateRequest {
  name: string
  description: string | null
  permissions: Permission[]
}
