import { request } from '@/shared/api/http'
import type { PermissionTemplate, PermissionTemplateRequest } from './types'

const BASE = '/api/v1/permission-templates'

export const fetchTemplates = (signal?: AbortSignal) =>
  request<PermissionTemplate[]>(BASE, { signal })

export const createTemplate = (body: PermissionTemplateRequest) =>
  request<PermissionTemplate>(BASE, { method: 'POST', body })

export const updateTemplate = (id: string, body: PermissionTemplateRequest) =>
  request<PermissionTemplate>(`${BASE}/${id}`, { method: 'PUT', body })

export const deleteTemplate = (id: string) => request<void>(`${BASE}/${id}`, { method: 'DELETE' })
