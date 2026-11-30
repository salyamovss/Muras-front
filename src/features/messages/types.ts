import type { Role } from '@/features/auth/types'

export interface Recipient {
  id: string
  username: string
  fullName: string | null
  role: Role
  hasEmail: boolean
}

export interface MessageRequest {
  recipientIds: string[]
  subject: string
  text: string
}

export const ATTACHMENT_LIMITS = {
  maxFiles: 5,
  maxFileSize: 10 * 1024 * 1024,
  maxTotalSize: 15 * 1024 * 1024,
  accept:
    '.pdf,.doc,.docx,.odt,.rtf,.txt,.xls,.xlsx,.ods,.csv,.ppt,.pptx,.odp,.jpg,.jpeg,.png,.gif,.webp,.zip',
}

export interface MessageResult {
  sentTo: string[]
  withoutEmail: string[]
}
