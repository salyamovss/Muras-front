// Ids match the seed in the backend (020-insert-countries). Replace with an API call
// once the countries dictionary endpoint exists.
export const COUNTRIES = [
  { id: '30000000-0000-4000-8000-000000000001', code: 'KGZ', slug: 'kyrgyzstan' },
  { id: '30000000-0000-4000-8000-000000000002', code: 'KAZ', slug: 'kazakhstan' },
  { id: '30000000-0000-4000-8000-000000000003', code: 'UZB', slug: 'uzbekistan' },
  { id: '30000000-0000-4000-8000-000000000004', code: 'TJK', slug: 'tajikistan' },
  { id: '30000000-0000-4000-8000-000000000005', code: 'TKM', slug: 'turkmenistan' },
] as const

export type Country = (typeof COUNTRIES)[number]
export type CountryCode = Country['code']

export const DEFAULT_COUNTRY_CODE: CountryCode = 'KGZ'

export function findCountryById(id: string | null | undefined) {
  return COUNTRIES.find((country) => country.id === id)
}

export function findCountryBySlug(slug: string | undefined) {
  return COUNTRIES.find((country) => country.slug === slug)
}
