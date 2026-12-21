import type { UiLanguage } from '@/shared/i18n'

export interface SiteContacts {
  email: string | null
  phone: string | null
  address: Record<UiLanguage, string | null>
}
