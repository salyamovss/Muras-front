import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as api from './api'
import type { PermissionTemplateRequest } from './types'

const templatesKey = ['permission-templates'] as const

export function usePermissionTemplates() {
  return useQuery({
    queryKey: templatesKey,
    queryFn: ({ signal }) => api.fetchTemplates(signal),
  })
}

function useTemplateMutation<T>(fn: (variables: T) => Promise<unknown>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => client.invalidateQueries({ queryKey: templatesKey }),
  })
}

export function useSaveTemplate() {
  return useTemplateMutation(({ id, body }: { id?: string; body: PermissionTemplateRequest }) =>
    id ? api.updateTemplate(id, body) : api.createTemplate(body),
  )
}

export function useDeleteTemplate() {
  return useTemplateMutation((id: string) => api.deleteTemplate(id))
}
