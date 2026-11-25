import type { User } from '@/features/auth/types'
import { request } from '@/shared/api/http'
import type { CreateUserRequest, UpdateAccessRequest, UpdateProfileRequest } from './types'

export function fetchUsers(signal?: AbortSignal) {
  return request<User[]>('/users', { signal })
}

export function createUser(body: CreateUserRequest) {
  return request<User>('/auth/register', { method: 'POST', body })
}

export function updateProfile(id: string, body: UpdateProfileRequest) {
  return request<User>(`/users/${id}`, { method: 'PATCH', body })
}

export function updateAccess(id: string, body: UpdateAccessRequest) {
  return request<User>(`/users/${id}/access`, { method: 'PUT', body })
}

export function setEnabled(id: string, enabled: boolean) {
  return request<User>(`/users/${id}/enabled`, { method: 'PATCH', body: { enabled } })
}

export function setPassword(id: string, password: string) {
  return request<void>(`/users/${id}/password`, { method: 'PATCH', body: { password } })
}
