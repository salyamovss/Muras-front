import { useQueries, useQuery } from '@tanstack/react-query'
import { fetchPublicMaterials } from '@/features/materials/api'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { pickName } from '@/shared/lib/translations'
import { fetchCountries } from './api'
import type { Country } from './types'

export function useCountries() {
  return useQuery({
    queryKey: ['countries'],
    queryFn: ({ signal }) => fetchCountries(signal),
    staleTime: 10 * 60 * 1000,
  })
}

export function useCountryName() {
  const language = useUiLanguage()
  return (country: Country) => pickName(country.names, language, country.code)
}

export function useCountryById(id: string | null | undefined) {
  const { data } = useCountries()
  return data?.find((country) => country.id === id)
}

export function countrySlug(country: Pick<Country, 'code'>) {
  return country.code.toLowerCase()
}

export function useCountryMaterialCounts(countries: Country[] | undefined) {
  return useQueries({
    queries: (countries ?? []).map((country) => ({
      queryKey: ['materials', 'count', 'country', country.id],
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        fetchPublicMaterials({ countryId: [country.id] }, 0, 1, signal),
      select: (page: { totalItems: number }) => page.totalItems,
      staleTime: 5 * 60 * 1000,
    })),
    combine: (results) =>
      Object.fromEntries(
        (countries ?? []).map((country, index) => [country.id, results[index]?.data]),
      ) as Partial<Record<string, number>>,
  })
}
