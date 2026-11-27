import { request } from '@/shared/api/http'
import type { StorageUsage } from './types'

export const fetchStorageUsage = (signal?: AbortSignal) =>
  request<StorageUsage>('/api/v1/storage', { signal })
