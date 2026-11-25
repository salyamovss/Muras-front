import { DEFAULT_COUNTRY_CODE, COUNTRIES } from '@/features/countries/countries'

const defaultCountrySlug = COUNTRIES.find((c) => c.code === DEFAULT_COUNTRY_CODE)!.slug

export const routes = {
  home: '/',
  catalog: '/catalog',
  material: (slug: string) => `/materials/${slug}`,
  country: (slug: string = defaultCountrySlug) => `/countries/${slug}`,
  about: '/about',
  contacts: '/contacts',
  support: '/support',
  terms: '/terms',
}
