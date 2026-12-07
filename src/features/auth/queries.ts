import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useSyncExternalStore } from 'react'
import { ApiError } from '@/shared/api/http'
import { changePassword, fetchCurrentUser, login, logout, updateProfile } from './api'
import { tokenStorage } from './tokenStorage'
import './session'

const meKey = ['auth', 'me'] as const

export function useCurrentUser() {
  const queryClient = useQueryClient()

  useEffect(() => {
    const onLogout = () => queryClient.removeQueries({ queryKey: ['auth'] })
    window.addEventListener('muras:logout', onLogout)
    return () => window.removeEventListener('muras:logout', onLogout)
  }, [queryClient])

  return useQuery({
    queryKey: meKey,
    queryFn: async ({ signal }) => {
      try {
        return await fetchCurrentUser(signal)
      } catch (error) {
        // a token the server no longer accepts would bounce between the panel and the login page
        if (isRejectedSession(error)) tokenStorage.set(null)
        throw error
      }
    },
    enabled: useSignedIn(),
    staleTime: 5 * 60 * 1000,
    retry: (failures, error) => !isRejectedSession(error) && failures < 2,
  })
}

// a deleted account still has a valid token, so it is dropped like an expired one
export function isRejectedSession(error: unknown) {
  return error instanceof ApiError && (error.status === 401 || error.code === 'ACCOUNT_NOT_FOUND')
}

export function useLogin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ username, password }: { username: string; password: string }) =>
      login(username, password),
    onSuccess: async (tokens) => {
      tokenStorage.set(tokens)
      await queryClient.invalidateQueries({ queryKey: meKey })
    },
  })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: (user) => {
      queryClient.setQueryData(meKey, user)
      void queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}

// the server closes every other session and returns tokens for this one
export function useChangePassword() {
  return useMutation({
    mutationFn: changePassword,
    onSuccess: (tokens) => tokenStorage.set(tokens),
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  return async () => {
    const tokens = tokenStorage.get()
    tokenStorage.set(null)
    queryClient.clear()
    if (tokens) await logout(tokens.refreshToken).catch(() => undefined)
  }
}

export function isSignedIn() {
  return Boolean(tokenStorage.get())
}

export function useSignedIn() {
  return useSyncExternalStore(tokenStorage.subscribe, isSignedIn)
}
