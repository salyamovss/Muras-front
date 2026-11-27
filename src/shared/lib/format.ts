const LOCALES: Record<string, string> = { ky: 'ky-KG', ru: 'ru-RU', en: 'en-GB' }

export function formatDate(value: string | null | undefined, language: string) {
  if (!value) return null
  return new Intl.DateTimeFormat(LOCALES[language] ?? language, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value))
}

export function formatFileSize(bytes: number | null | undefined) {
  if (!bytes) return null
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let size = bytes
  let unit = 0
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024
    unit++
  }
  return `${size.toFixed(size < 10 && unit > 0 ? 1 : 0)} ${units[unit]}`
}
