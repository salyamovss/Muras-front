import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { User } from '@/features/auth/types'
import * as api from './api'
import type { CreateUserRequest, UpdateAccessRequest, UpdateProfileRequest } from './types'

const usersKey = ['users'] as const

export function useUsers() {
  return useQuery({
    queryKey: usersKey,
    queryFn: ({ signal }) => api.fetchUsers(signal),
  })
}

function useUserMutation<T>(fn: (variables: T) => Promise<unknown>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: usersKey }),
  })
}

export function useCreateUser() {
  return useUserMutation((body: CreateUserRequest) => api.createUser(body))
}

export interface SaveUserVariables {
  user: User
  profile: UpdateProfileRequest
  access: UpdateAccessRequest
}

export function useSaveUser() {
  const queryClient = useQueryClient()
  return useUserMutation(async ({ user, profile, access }: SaveUserVariables) => {
    await api.updateProfile(user.id, profile)
    await api.updateAccess(user.id, access)
    await queryClient.invalidateQueries({ queryKey: ['auth', 'me'] })
  })
}

export function useSetEnabled() {
  return useUserMutation(({ id, enabled }: { id: string; enabled: boolean }) =>
    api.setEnabled(id, enabled),
  )
}

export function useSetPassword() {
  return useMutation({
    mutationFn: ({ id, password }: { id: string; password: string }) =>
      api.setPassword(id, password),
  })
}
