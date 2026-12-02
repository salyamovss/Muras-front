import { request } from '@/shared/api/http'
import type { ContentLanguage } from '@/features/materials/types'

const BASE = '/api/v1/catalog/translations'

export interface TranslateRequest {
  sourceLanguage: string | null
  targetLanguages: ContentLanguage[]
  texts: Record<string, string>
}

export interface TranslateResponse {
  translations: Partial<Record<ContentLanguage, Record<string, string>>>
}

export const fetchTranslationStatus = (signal?: AbortSignal) =>
  request<{ enabled: boolean }>(`${BASE}/status`, { signal })

export const translateTexts = (body: TranslateRequest) =>
  request<TranslateResponse>(BASE, { method: 'POST', body })
