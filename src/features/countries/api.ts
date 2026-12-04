import { request } from '@/shared/api/http'
import { env } from '@/shared/config/env'
import type { Country } from './types'

export function fetchCountries(signal?: AbortSignal) {
  return request<Country[]>('/api/v1/public/countries', { signal })
}

export function countryCoverUrl(id: string, version: number) {
  return `${env.apiUrl}/api/v1/public/countries/${id}/cover?v=${version}`
}
