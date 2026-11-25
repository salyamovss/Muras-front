import { useCategories } from '@/features/categories/queries'
import { countrySlug, useCountries } from '@/features/countries/queries'
import type { MaterialFilters } from '../types'
import type { CatalogParams } from './useCatalogParams'

// Turns the slugs from the URL into the ids the API expects. While the reference data
// is loading, `ready` stays false so we don't fire an unfiltered request first.
export function useCatalogFilters(params: CatalogParams, fixed: MaterialFilters = {}) {
  const countries = useCountries()
  const categories = useCategories()

  const country = params.country
    ? countries.data?.find((c) => countrySlug(c) === params.country)
    : undefined
  const category = params.category
    ? categories.data?.find((c) => c.slug === params.category)
    : undefined

  const ready =
    (!params.country || !countries.isPending) && (!params.category || !categories.isPending)

  const filters: MaterialFilters = {
    search: params.q || undefined,
    materialTypeCode: params.type,
    countryId: country?.id,
    categoryId: category?.id,
    sort: params.sort,
    ...fixed,
  }

  return { filters, ready, country, category }
}
