export interface TopicRequest {
  id: string
  name: string
  language: string | null
  comment: string | null
  status: 'NEW' | 'ADDED' | 'DECLINED'
  requestedBy: string
  materialId: string | null
  materialTitle: string | null
  createdAt: string
}

export interface TopicRequestCreate {
  name: string
  language: string
  comment?: string
  materialId?: string
}
