import { request } from '@/shared/api/http'
import type { Country } from './types'

export function fetchCountries(signal?: AbortSignal) {
  return request<Country[]>('/api/v1/public/countries', { signal })
}
