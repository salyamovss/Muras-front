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

export type SupportRequestStatus = 'NEW' | 'PROCESSED'

export interface SupportReply {
  id: string
  subject: string
  text: string
  attachmentNames: string[]
  sentBy: string | null
  sentAt: string
}

export interface SupportRequest {
  id: string
  name: string
  email: string
  message: string
  language: UiLanguage | null
  status: SupportRequestStatus
  createdAt: string
  processedAt: string | null
  replyCount: number
  replies: SupportReply[]
}

export interface SupportReplyRequest {
  subject: string
  text: string
  files: File[]
}
