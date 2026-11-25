import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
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
    queryFn: ({ signal }) => fetchCurrentUser(signal),
    enabled: Boolean(tokenStorage.get()),
    staleTime: 5 * 60 * 1000,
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
