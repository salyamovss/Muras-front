export const routes = {
  home: '/',
  catalog: '/catalog',
  material: (slug: string) => `/materials/${slug}`,
  countries: '/countries',
  country: (slug: string) => `/countries/${slug}`,
  authors: '/authors',
  author: (name: string) => `/authors/${encodeURIComponent(name)}`,
  about: '/about',
  contacts: '/contacts',
  support: '/support',
  terms: '/terms',
}
