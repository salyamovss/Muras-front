import type { MaterialStatus } from '@/features/admin-materials/types'
import type { FileRole } from '@/features/materials/types'

export type StorageFileType = 'PDF' | 'IMAGE' | 'AUDIO' | 'VIDEO' | 'OTHER'

export interface DiskUsage {
  totalBytes: number
  usedBytes: number
  freeBytes: number
  lowSpace: boolean
}

export interface StorageTypeUsage {
  type: StorageFileType
  bytes: number
  count: number
}

export interface LargeFile {
  fileId: string
  materialId: string
  materialTitles: Record<string, string>
  materialStatus: MaterialStatus
  materialDeleted: boolean
  fileName: string
  contentType: string
  fileRole: FileRole
  sizeBytes: number
  createdAt: string
}

export interface StorageUsage {
  disk: DiskUsage | null
  filesBytes: number
  filesCount: number
  deletedMaterialsBytes: number
  databaseBytes: number | null
  byType: StorageTypeUsage[]
  largestFiles: LargeFile[]
}

export interface PurgeResult {
  materials: number
  files: number
  freedBytes: number
}
