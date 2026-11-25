import type { IconName } from '@/shared/ui'
import type { MaterialTypeCode } from '../types'

export const MATERIAL_TYPES: MaterialTypeCode[] = ['PDF', 'IMAGE', 'AUDIO', 'VIDEO']

export const materialTypeIcon: Record<MaterialTypeCode, IconName> = {
  PDF: 'document',
  IMAGE: 'image',
  AUDIO: 'audio',
  VIDEO: 'video',
}
