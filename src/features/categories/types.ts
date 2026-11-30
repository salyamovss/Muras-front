import type { LocalizedNames } from '@/shared/lib/translations'

export interface Category {
  id: string
  slug: string
  names: LocalizedNames
  descriptions?: LocalizedNames
  coverVersion?: number | null
}
