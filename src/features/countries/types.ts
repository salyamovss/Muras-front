import type { LocalizedNames } from '@/shared/lib/translations'

export interface Country {
  id: string
  code: string
  names: LocalizedNames
  defaultCountry: boolean
  coverVersion?: number | null
}
