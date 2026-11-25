import { useQuery } from '@tanstack/react-query'
import { request } from '@/shared/api/http'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { pickName, type LocalizedNames } from '@/shared/lib/translations'

export interface OriginalLanguage {
  code: string
  names: LocalizedNames
}

export function useOriginalLanguages() {
  return useQuery({
    queryKey: ['original-languages'],
    queryFn: ({ signal }) =>
      request<OriginalLanguage[]>('/api/v1/public/original-languages', { signal }),
    staleTime: 30 * 60 * 1000,
  })
}

export function useOriginalLanguageName(code: string | null | undefined) {
  const language = useUiLanguage()
  const { data } = useOriginalLanguages()
  if (!code) return null
  const found = data?.find((item) => item.code === code)
  return found ? pickName(found.names, language, code) : code
}
