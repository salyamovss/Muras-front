export type NotificationType =
  | 'SUBMITTED'
  | 'PUBLISHED'
  | 'RETURNED'
  | 'DELETION_APPROVED'
  | 'DELETION_REJECTED'
  | 'UNPUBLISHED'
  | 'REVIEW_REQUESTED'
  | 'DELETION_REQUESTED'
  | 'TOPIC_REQUESTED'
  | 'TOPIC_ADDED'
  | 'TOPIC_DECLINED'

export interface AdminNotification {
  id: string
  type: NotificationType
  materialId: string | null
  materialTitle: string | null
  topicName: string | null
  actorName: string | null
  comment: string | null
  createdAt: string
  read: boolean
}
