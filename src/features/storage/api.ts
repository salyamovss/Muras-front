import { request } from '@/shared/api/http'
import type { PurgeResult, StorageUsage } from './types'

export const fetchStorageUsage = (signal?: AbortSignal) =>
  request<StorageUsage>('/api/v1/storage', { signal })

export const purgeMaterial = (id: string) =>
  request<PurgeResult>(`/api/v1/storage/materials/${id}`, { method: 'DELETE' })

export const purgeDeletedMaterials = () =>
  request<PurgeResult>('/api/v1/storage/purge-deleted', { method: 'POST' })
