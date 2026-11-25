import type { Permission, Role } from '@/features/auth/types'

export interface CreateUserRequest {
  username: string
  password: string
  fullName: string
  email: string
  role: Role
  permissions: Permission[]
}

export interface UpdateProfileRequest {
  fullName: string
  email: string
}

export interface UpdateAccessRequest {
  role: Role
  permissions: Permission[]
}
