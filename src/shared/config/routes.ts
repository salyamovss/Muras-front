export const routes = {
  home: '/',
  catalog: '/catalog',
  material: (slug: string) => `/materials/${slug}`,
  countries: '/countries',
  country: (slug: string) => `/countries/${slug}`,
  author: (name: string) => `/authors/${encodeURIComponent(name)}`,
  about: '/about',
  contacts: '/contacts',
  support: '/support',
  terms: '/terms',
}
