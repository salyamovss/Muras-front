import { useQueries } from '@tanstack/react-query'
import { fetchPublicMaterials } from '@/features/materials/api'
import { COUNTRIES } from './countries'

export function useCountryMaterialCounts() {
  return useQueries({
    queries: COUNTRIES.map((country) => ({
      queryKey: ['materials', 'count', 'country', country.id],
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        fetchPublicMaterials({ countryId: country.id }, 0, 1, signal),
      select: (page: { totalItems: number }) => page.totalItems,
      staleTime: 5 * 60 * 1000,
    })),
    combine: (results) =>
      Object.fromEntries(COUNTRIES.map((country, index) => [country.code, results[index]?.data])),
  })
}
