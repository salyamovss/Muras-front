import type { TFunction } from 'i18next'
import { ATTACHMENT_LIMITS } from '@/features/messages/types'

export function attachmentError(files: File[], t: TFunction) {
  if (files.length > ATTACHMENT_LIMITS.maxFiles) {
    return t('admin.messages.tooManyFiles', { count: ATTACHMENT_LIMITS.maxFiles })
  }
  const large = files.find((file) => file.size > ATTACHMENT_LIMITS.maxFileSize)
  if (large) return t('admin.messages.fileTooLarge', { name: large.name })
  const total = files.reduce((sum, file) => sum + file.size, 0)
  if (total > ATTACHMENT_LIMITS.maxTotalSize) return t('admin.messages.filesTooLarge')
  return undefined
}
