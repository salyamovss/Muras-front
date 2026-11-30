import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useSyncExternalStore } from 'react'
import { ApiError } from '@/shared/api/http'
import { fetchCurrentUser, login, logout } from './api'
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
        if (error instanceof ApiError && error.status === 401) tokenStorage.set(null)
        throw error
      }
    },
    enabled: useSignedIn(),
    staleTime: 5 * 60 * 1000,
    retry: (failures, error) =>
      !(error instanceof ApiError && error.status === 401) && failures < 2,
  })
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
