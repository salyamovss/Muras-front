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
