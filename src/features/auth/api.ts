import { request } from '@/shared/api/http'
import type { Tokens, User } from './types'

export function login(username: string, password: string) {
  return request<Tokens>('/auth/login', {
    method: 'POST',
    body: { username, password },
    anonymous: true,
  })
}

export function refreshTokens(refreshToken: string) {
  return request<Tokens>('/auth/refresh', {
    method: 'POST',
    body: { refreshToken },
    anonymous: true,
  })
}

export function logout(refreshToken: string) {
  return request<void>('/auth/logout', {
    method: 'POST',
    body: { refreshToken },
    anonymous: true,
  })
}

export function fetchCurrentUser(signal?: AbortSignal) {
  return request<User>('/auth/me', { signal })
}

export function updateProfile(body: { fullName: string; email: string }) {
  return request<User>('/auth/me', { method: 'PATCH', body })
}

export function changePassword(body: { currentPassword: string; newPassword: string }) {
  return request<Tokens>('/auth/me/password', { method: 'POST', body })
}
