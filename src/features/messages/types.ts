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

export interface MessageResult {
  sentTo: string[]
  withoutEmail: string[]
}
