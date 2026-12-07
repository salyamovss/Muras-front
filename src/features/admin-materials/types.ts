import type {
  AccessType,
  ContentLanguage,
  MaterialFile,
  MaterialTypeCode,
} from '@/features/materials/types'

export type MaterialStatus =
  'DRAFT' | 'PENDING_REVIEW' | 'REJECTED' | 'PUBLISHED' | 'DELETE_REQUESTED' | 'ARCHIVED'

export interface AdminTranslation {
  id?: string
  languageCode: ContentLanguage
  title: string
  description: string | null
  keywords: string | null
  authorName: string | null
  placeOfOrigin: string | null
  source: string | null
  rightsHolder: string | null
}

export interface AdminMaterial {
  id: string
  slug: string | null
  materialStatus: MaterialStatus
  accessType: AccessType
  materialTypeCode: MaterialTypeCode | null
  originalLanguageCode: string
  originalTitle: string | null
  originalDescription: string | null
  originalKeywords?: string | null
  originalAuthorName?: string | null
  originalPlaceOfOrigin?: string | null
  originalSource?: string | null
  originalRightsHolder?: string | null
  countryId: string | null
  yearOrPeriod: string | null
  placeLatitude?: number | null
  placeLongitude?: number | null
  categoryIds: string[]
  translations: AdminTranslation[]
  files?: MaterialFile[]
  createdById: string | null
  createdByUsername: string | null
  publishedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface MaterialSaveRequest {
  accessType: AccessType
  originalLanguageCode: string
  originalTitle: string | null
  originalDescription: string | null
  originalKeywords: string | null
  originalAuthorName: string | null
  originalPlaceOfOrigin: string | null
  originalSource: string | null
  originalRightsHolder: string | null
  countryId: string | null
  yearOrPeriod: string | null
  placeLatitude: number | null
  placeLongitude: number | null
  categoryIds: string[]
  translations: Omit<AdminTranslation, 'id'>[]
}

export type RequestType = 'PUBLISH' | 'DELETE'
export type ReviewDecision = 'PENDING' | 'APPROVED' | 'REJECTED'

// null means the remark is about the whole material: details, files
export type RemarkVersion = ContentLanguage | 'original' | null

export interface ReviewRemark {
  id: string
  reviewRequestId: string
  versionCode: RemarkVersion
  text: string
  createdById: string | null
  createdByName: string | null
  createdAt: string
}

export interface ReviewRequest {
  id: string
  materialId: string
  requestType: RequestType
  requestedById: string | null
  requestedByUsername: string | null
  requestedByName: string | null
  requestReason: string | null
  decision: ReviewDecision
  decidedById: string | null
  decidedByUsername: string | null
  decidedByName: string | null
  decisionComment: string | null
  requestedAt: string
  decidedAt: string | null
  remarks?: ReviewRemark[]
}

export interface ReviewRequestListItem {
  id: string
  materialId: string
  materialTitles: Partial<Record<string, string>>
  materialTypeCode: MaterialTypeCode | null
  materialStatus: MaterialStatus
  requestType: RequestType
  decision: ReviewDecision
  requestedById: string | null
  requestedByName: string | null
  requestReason: string | null
  decidedByName: string | null
  decisionComment: string | null
  remarksCount: number
  requestedAt: string
  decidedAt: string | null
}

export interface ReviewRequestFilters {
  type?: RequestType
  decision?: ReviewDecision
  materialTypeCode?: MaterialTypeCode
  search?: string
  requestedById?: string
  oldestFirst?: boolean
}

export type AdminMaterialSort = 'UPDATED' | 'NEWEST' | 'OLDEST' | 'TITLE'

export interface AdminMaterialFilters {
  search?: string
  materialTypeCode?: MaterialTypeCode
  status?: MaterialStatus
  createdById?: string
  sort?: AdminMaterialSort
  lang?: ContentLanguage
}

export interface MaterialStats {
  byStatus: Partial<Record<MaterialStatus, number>>
  total: number
}

export interface BulkSubmitResult {
  submitted: string[]
  failed: { materialId: string; code?: string; message: string; params?: Record<string, unknown> }[]
}
