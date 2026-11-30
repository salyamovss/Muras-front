export type Role = 'ADMIN' | 'SUPERADMIN'

export type Permission =
  | 'MATERIAL_EDIT'
  | 'MATERIAL_SUBMIT'
  | 'REQUEST_HISTORY_VIEW'
  | 'USER_MANAGE'
  | 'DICTIONARY_MANAGE'
  | 'RECOMMENDATION_MANAGE'
  | 'STORAGE_VIEW'

export interface User {
  id: string
  username: string
  fullName: string | null
  email: string | null
  role: Role
  permissions?: Permission[]
  enabled: boolean
  createdAt: string
}

export interface Tokens {
  accessToken: string
  refreshToken: string
}
