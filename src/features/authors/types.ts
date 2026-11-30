export interface Author {
  name: string
  materialsCount: number
  countryCode: string | null
}

export interface AuthorFilters {
  search?: string
  letter?: string
}
