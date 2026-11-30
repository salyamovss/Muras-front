import { pickByLanguage } from '@/shared/lib/translations'
import type { AdminMaterial, MaterialStatus } from './types'

export const MATERIAL_STATUSES: MaterialStatus[] = [
  'DRAFT',
  'PENDING_REVIEW',
  'REJECTED',
  'PUBLISHED',
  'DELETE_REQUESTED',
  'ARCHIVED',
]

export function adminMaterialTitle(material: AdminMaterial, language: string) {
  return pickByLanguage(material.translations, language)?.title || material.originalTitle || ''
}

export function canOwnerEdit(material: AdminMaterial) {
  return material.materialStatus === 'DRAFT' || material.materialStatus === 'REJECTED'
}

export function canSuperadminEdit(material: Pick<AdminMaterial, 'materialStatus'>) {
  return ['PUBLISHED', 'PENDING_REVIEW', 'ARCHIVED'].includes(material.materialStatus)
}
