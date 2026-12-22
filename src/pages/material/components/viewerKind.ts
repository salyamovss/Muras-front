import type { MaterialTypeCode } from '@/features/materials/types'

export function viewerKind(contentType: string): MaterialTypeCode | null {
  if (contentType === 'application/pdf') return 'PDF'
  if (contentType.startsWith('image/')) return 'IMAGE'
  if (contentType.startsWith('audio/')) return 'AUDIO'
  if (contentType.startsWith('video/')) return 'VIDEO'
  return null
}
