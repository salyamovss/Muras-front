import type {
  AccessType,
  ContentLanguage,
  MaterialFile,
  MaterialTypeCode,
} from '@/features/materials/types'

export type MaterialStatus =
  'DRAFT' | 'PENDING_REVIEW' | 'REJECTED' | 'PUBLISHED' | 'DELETE_REQUESTED'

export interface AdminTranslation {
  id?: string
  languageCode: ContentLanguage
  title: string
  description: string | null
  keywords: string | null
  authorName: string | null
  placeOfOrigin: string | null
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
  countryId: string | null
  source: string | null
  rightsHolder: string | null
  yearOrPeriod: string | null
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
  countryId: string | null
  source: string | null
  rightsHolder: string | null
  yearOrPeriod: string | null
  categoryIds: string[]
  translations: Omit<AdminTranslation, 'id'>[]
}

export interface ReviewRequest {
  id: string
  materialId: string
  requestType: 'PUBLISH' | 'DELETE'
  requestedById: string | null
  requestedByUsername: string | null
  requestReason: string | null
  decision: 'PENDING' | 'APPROVED' | 'REJECTED'
  decidedById: string | null
  decidedByUsername: string | null
  decisionComment: string | null
  requestedAt: string
  decidedAt: string | null
}

export interface AdminMaterialFilters {
  search?: string
  materialTypeCode?: MaterialTypeCode
  status?: MaterialStatus
}
