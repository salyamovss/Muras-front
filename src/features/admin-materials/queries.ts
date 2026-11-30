import { useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '@/shared/api/http'
import * as api from './api'
import type {
  AdminMaterialFilters,
  MaterialSaveRequest,
  RemarkVersion,
  ReviewRequestFilters,
} from './types'

export const adminMaterialKeys = {
  all: ['admin-materials'] as const,
  list: (scope: api.MaterialScope, filters: AdminMaterialFilters, page: number, size: number) =>
    [...adminMaterialKeys.all, 'list', scope, filters, page, size] as const,
  detail: (id: string) => [...adminMaterialKeys.all, 'detail', id] as const,
  review: (id: string) => [...adminMaterialKeys.all, 'review', id] as const,
  remarks: (id: string) => [...adminMaterialKeys.all, 'remarks', id] as const,
  history: (id: string) => [...adminMaterialKeys.all, 'history', id] as const,
  stats: () => [...adminMaterialKeys.all, 'stats'] as const,
  requests: (scope: api.RequestScope, filters: ReviewRequestFilters, page: number, size: number) =>
    [...adminMaterialKeys.all, 'requests', scope, filters, page, size] as const,
}

export function useAdminMaterials(
  scope: api.MaterialScope,
  filters: AdminMaterialFilters,
  page = 0,
  size = 20,
  enabled = true,
) {
  return useQuery({
    queryKey: adminMaterialKeys.list(scope, filters, page, size),
    queryFn: ({ signal }) => api.fetchAdminMaterials(scope, filters, page, size, signal),
    placeholderData: keepPreviousData,
    enabled,
  })
}

export function useMaterialStats() {
  return useQuery({
    queryKey: adminMaterialKeys.stats(),
    queryFn: ({ signal }) => api.fetchMaterialStats(signal),
  })
}

export function useReviewRequests(
  scope: api.RequestScope,
  filters: ReviewRequestFilters,
  page = 0,
  size = 20,
) {
  return useQuery({
    queryKey: adminMaterialKeys.requests(scope, filters, page, size),
    queryFn: ({ signal }) => api.fetchReviewRequests(scope, filters, page, size, signal),
    placeholderData: keepPreviousData,
  })
}

export function useReviewHistory(id: string, enabled = true) {
  return useQuery({
    queryKey: adminMaterialKeys.history(id),
    queryFn: ({ signal }) => api.fetchReviewHistory(id, signal),
    enabled,
  })
}

export function useRemarks(id: string, enabled = true) {
  return useQuery({
    queryKey: adminMaterialKeys.remarks(id),
    queryFn: ({ signal }) => api.fetchRemarks(id, signal),
    enabled,
  })
}

export function useRemarkActions(materialId: string) {
  const queryClient = useQueryClient()
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: adminMaterialKeys.remarks(materialId) })

  const add = useMutation({
    mutationFn: ({ versionCode, text }: { versionCode: RemarkVersion; text: string }) =>
      api.addRemark(materialId, versionCode, text),
    onSuccess: refresh,
  })
  const remove = useMutation({
    mutationFn: (remarkId: string) => api.deleteRemark(materialId, remarkId),
    onSuccess: refresh,
  })
  return { add, remove }
}

export function useBulkSubmit() {
  const invalidate = useInvalidateMaterials()
  return useMutation({ mutationFn: api.bulkSubmit, onSuccess: invalidate })
}

export function useAdminMaterial(id: string | undefined) {
  return useQuery({
    queryKey: adminMaterialKeys.detail(id ?? ''),
    queryFn: ({ signal }) => api.fetchAdminMaterial(id!, signal),
    enabled: Boolean(id),
  })
}

export function useLastReview(id: string | undefined, enabled = true) {
  return useQuery({
    queryKey: adminMaterialKeys.review(id ?? ''),
    queryFn: async ({ signal }) => {
      try {
        return await api.fetchLastReview(id!, signal)
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null
        throw error
      }
    },
    enabled: Boolean(id) && enabled,
  })
}

function useInvalidateMaterials() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: adminMaterialKeys.all })
}

export function useSaveMaterial() {
  const invalidate = useInvalidateMaterials()
  return useMutation({
    mutationFn: ({ id, body }: { id?: string; body: MaterialSaveRequest }) =>
      id ? api.updateMaterial(id, body) : api.createMaterial(body),
    onSuccess: invalidate,
  })
}

type Action =
  | {
      type: 'submit' | 'approve' | 'approveDeletion' | 'delete' | 'restore' | 'returnToAuthor'
      id: string
    }
  | {
      type: 'reject' | 'requestDeletion' | 'rejectDeletion' | 'unpublish'
      id: string
      reason: string
    }

export function useMaterialAction() {
  const invalidate = useInvalidateMaterials()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (action: Action) => {
      switch (action.type) {
        case 'submit':
          return api.submitMaterial(action.id)
        case 'approve':
          return api.approveMaterial(action.id)
        case 'approveDeletion':
          return api.approveDeletion(action.id)
        case 'delete':
          return api.deleteMaterial(action.id)
        case 'reject':
          return api.rejectMaterial(action.id, action.reason)
        case 'requestDeletion':
          return api.requestDeletion(action.id, action.reason)
        case 'rejectDeletion':
          return api.rejectDeletion(action.id, action.reason)
        case 'unpublish':
          return api.unpublishMaterial(action.id, action.reason)
        case 'restore':
          return api.restoreMaterial(action.id)
        case 'returnToAuthor':
          return api.returnToAuthor(action.id)
      }
    },
    onSuccess: async () => {
      await invalidate()
      await queryClient.invalidateQueries({ queryKey: ['materials'] })
    },
  })
}

export function useMaterialFiles(materialId: string) {
  const queryClient = useQueryClient()
  const [progress, setProgress] = useState(0)
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: adminMaterialKeys.detail(materialId) })

  const upload = useMutation({
    mutationFn: ({ file, role }: { file: File; role: 'PRIMARY' | 'COVER' | 'SUPPLEMENTARY' }) => {
      setProgress(0)
      return api.uploadMaterialFile(materialId, file, role, setProgress)
    },
    onSuccess: refresh,
  })
  const remove = useMutation({
    mutationFn: (fileId: string) => api.deleteMaterialFile(materialId, fileId),
    onSuccess: refresh,
  })
  return { upload, remove, progress }
}
