import type { FileRole, MaterialFile } from '@/features/materials/types'
import { request, requestBlob, upload } from '@/shared/api/http'
import { toPage, type SpringPage } from '@/shared/api/types'
import type {
  AdminMaterial,
  AdminMaterialFilters,
  MaterialSaveRequest,
  ReviewRequest,
} from './types'

const BASE = '/api/v1/catalog/materials'

export type MaterialScope = 'my' | 'all'

export async function fetchAdminMaterials(
  scope: MaterialScope,
  filters: AdminMaterialFilters,
  page: number,
  size: number,
  signal?: AbortSignal,
) {
  const raw = await request<SpringPage<AdminMaterial>>(scope === 'my' ? `${BASE}/my` : BASE, {
    query: { ...filters, page, size },
    signal,
  })
  return toPage(raw)
}

export const fetchAdminMaterial = (id: string, signal?: AbortSignal) =>
  request<AdminMaterial>(`${BASE}/${id}`, { signal })

export const createMaterial = (body: MaterialSaveRequest) =>
  request<AdminMaterial>(BASE, { method: 'POST', body })

export const updateMaterial = (id: string, body: MaterialSaveRequest) =>
  request<AdminMaterial>(`${BASE}/${id}`, { method: 'PUT', body })

export const deleteMaterial = (id: string) => request<void>(`${BASE}/${id}`, { method: 'DELETE' })

export const submitMaterial = (id: string) =>
  request<AdminMaterial>(`${BASE}/${id}/submit`, { method: 'POST' })

export const approveMaterial = (id: string) =>
  request<AdminMaterial>(`${BASE}/${id}/approve`, { method: 'POST' })

export const rejectMaterial = (id: string, reason: string) =>
  request<AdminMaterial>(`${BASE}/${id}/reject`, { method: 'POST', body: { reason } })

export const requestDeletion = (id: string, reason: string) =>
  request<AdminMaterial>(`${BASE}/${id}/deletion-request`, { method: 'POST', body: { reason } })

export const approveDeletion = (id: string) =>
  request<AdminMaterial>(`${BASE}/${id}/deletion-request/approve`, { method: 'POST' })

export const rejectDeletion = (id: string, reason: string) =>
  request<AdminMaterial>(`${BASE}/${id}/deletion-request/reject`, {
    method: 'POST',
    body: { reason },
  })

export const fetchLastReview = (id: string, signal?: AbortSignal) =>
  request<ReviewRequest>(`${BASE}/${id}/review`, { signal })

export function uploadMaterialFile(
  id: string,
  file: File,
  role: FileRole,
  onProgress?: (share: number) => void,
) {
  const body = new FormData()
  body.append('file', file)
  return upload<MaterialFile>(`${BASE}/${id}/files`, body, { role }, onProgress)
}

export const deleteMaterialFile = (id: string, fileId: string) =>
  request<void>(`${BASE}/${id}/files/${fileId}`, { method: 'DELETE' })

// Admin file links need the auth header, so the file is fetched and opened as a blob
export async function openAdminFile(id: string, fileId: string) {
  const preview = window.open('', '_blank')
  const blob = await requestBlob(`${BASE}/${id}/files/${fileId}/content`)
  const url = URL.createObjectURL(blob)
  if (preview) preview.location.href = url
  else window.location.href = url
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
