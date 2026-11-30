import type { UiLanguage } from '@/shared/i18n'

export interface SupportMessage {
  name: string
  email: string
  message: string
  language: UiLanguage
  // Honeypot, stays empty for people
  website: string
}

export interface SupportSettings {
  email: string | null
  defaultEmail: string | null
  recipients: string[]
}

export interface SupportPageInfo {
  qrVersion: number | null
}
