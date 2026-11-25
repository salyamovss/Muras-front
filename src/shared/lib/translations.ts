const FALLBACK_ORDER = ['ru', 'ky', 'en']

export function pickByLanguage<T extends { languageCode: string }>(
  items: T[],
  language: string,
): T | undefined {
  return (
    items.find((item) => item.languageCode === language) ??
    FALLBACK_ORDER.map((code) => items.find((item) => item.languageCode === code)).find(Boolean) ??
    items[0]
  )
}

export type LocalizedNames = Partial<Record<string, string>>

export function pickName(names: LocalizedNames, language: string, fallback = ''): string {
  return (
    names[language] ??
    FALLBACK_ORDER.map((code) => names[code]).find(Boolean) ??
    Object.values(names).find(Boolean) ??
    fallback
  )
}
