import { useCategories } from '@/features/categories/queries'
import { countrySlug, useCountries } from '@/features/countries/queries'
import type { MaterialFilters } from '../types'
import type { CatalogParams } from './useCatalogParams'

// Turns the slugs from the URL into the ids the API expects. While the reference data
// is loading, `ready` stays false so we don't fire an unfiltered request first.
export function useCatalogFilters(params: CatalogParams, fixed: MaterialFilters = {}) {
  const countries = useCountries()
  const categories = useCategories()

  const selectedCountries = (countries.data ?? []).filter((c) =>
    params.country.includes(countrySlug(c)),
  )
  const selectedCategories = (categories.data ?? []).filter((c) => params.category.includes(c.slug))

  const ready =
    (params.country.length === 0 || !countries.isPending) &&
    (params.category.length === 0 || !categories.isPending)

  const filters: MaterialFilters = {
    search: params.q || undefined,
    materialTypeCode: params.type.length ? params.type : undefined,
    countryId: selectedCountries.length ? selectedCountries.map((c) => c.id) : undefined,
    categoryId: selectedCategories.length ? selectedCategories.map((c) => c.id) : undefined,
    sort: params.sort,
    ...fixed,
  }

  return { filters, ready, countries: selectedCountries, categories: selectedCategories }
}
