import type { FileRole, MaterialFile } from '@/features/materials/types'
import { request, requestBlob, upload } from '@/shared/api/http'
import { toPage, type SpringPage } from '@/shared/api/types'
import type {
  AdminMaterial,
  AdminMaterialFilters,
  BulkSubmitResult,
  MaterialSaveRequest,
  MaterialStats,
  RemarkVersion,
  ReviewRemark,
  ReviewRequest,
  ReviewRequestFilters,
  ReviewRequestListItem,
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

// The reason can be empty when the superadmin already left remarks
export const rejectMaterial = (id: string, reason: string) =>
  request<AdminMaterial>(`${BASE}/${id}/reject`, {
    method: 'POST',
    body: { reason: reason || null },
  })

export const requestDeletion = (id: string, reason: string) =>
  request<AdminMaterial>(`${BASE}/${id}/deletion-request`, { method: 'POST', body: { reason } })

export const approveDeletion = (id: string) =>
  request<AdminMaterial>(`${BASE}/${id}/deletion-request/approve`, { method: 'POST' })

export const unpublishMaterial = (id: string, reason: string) =>
  request<AdminMaterial>(`${BASE}/${id}/unpublish`, {
    method: 'POST',
    body: { reason: reason || null },
  })

export const restoreMaterial = (id: string) =>
  request<AdminMaterial>(`${BASE}/${id}/restore`, { method: 'POST' })

export const returnToAuthor = (id: string) =>
  request<AdminMaterial>(`${BASE}/${id}/return-to-author`, { method: 'POST' })

export const rejectDeletion = (id: string, reason: string) =>
  request<AdminMaterial>(`${BASE}/${id}/deletion-request/reject`, {
    method: 'POST',
    body: { reason },
  })

export const fetchLastReview = (id: string, signal?: AbortSignal) =>
  request<ReviewRequest>(`${BASE}/${id}/review`, { signal })

export const fetchMaterialStats = (signal?: AbortSignal) =>
  request<MaterialStats>(`${BASE}/stats`, { signal })

export const bulkSubmit = (materialIds: string[]) =>
  request<BulkSubmitResult>(`${BASE}/bulk-submit`, { method: 'POST', body: { materialIds } })

export const fetchRemarks = (id: string, signal?: AbortSignal) =>
  request<ReviewRemark[]>(`${BASE}/${id}/remarks`, { signal })

export const addRemark = (id: string, versionCode: RemarkVersion, text: string) =>
  request<ReviewRemark>(`${BASE}/${id}/remarks`, {
    method: 'POST',
    body: { versionCode, text },
  })

export const deleteRemark = (id: string, remarkId: string) =>
  request<void>(`${BASE}/${id}/remarks/${remarkId}`, { method: 'DELETE' })

export const fetchReviewHistory = (id: string, signal?: AbortSignal) =>
  request<ReviewRequest[]>(`${BASE}/${id}/reviews`, { signal })

export type RequestScope = 'my' | 'all'

export async function fetchReviewRequests(
  scope: RequestScope,
  filters: ReviewRequestFilters,
  page: number,
  size: number,
  signal?: AbortSignal,
) {
  const path = '/api/v1/catalog/review-requests' + (scope === 'my' ? '/my' : '')
  const raw = await request<SpringPage<ReviewRequestListItem>>(path, {
    query: { ...filters, page, size },
    signal,
  })
  return toPage(raw)
}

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

export const changeMaterialFileRole = (id: string, fileId: string, role: FileRole) =>
  request<MaterialFile>(`${BASE}/${id}/files/${fileId}/role`, { method: 'PUT', query: { role } })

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
