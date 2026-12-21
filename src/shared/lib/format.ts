const LOCALES: Record<string, string> = { ky: 'ky-KG', ru: 'ru-RU', en: 'en-GB' }

// traditional Kyrgyz month names, in the form used before the day: "бештин айынын 21и"
const KY_MONTHS = [
  'үчтүн айынын',
  'бирдин айынын',
  'жалган курандын',
  'чын курандын',
  'бугунун',
  'кулжанын',
  'текенин',
  'баш оонанын',
  'аяк оонанын',
  'тогуздун айынын',
  'жетинин айынын',
  'бештин айынын',
]

const KY_UNITS = ['', 'и', 'си', 'ү', 'ү', 'и', 'сы', 'си', 'и', 'у']
const KY_TENS = ['', 'у', 'сы', 'у']

function kyDayWithSuffix(day: number) {
  const unit = day % 10
  return `${day}${unit === 0 ? KY_TENS[Math.floor(day / 10)] : KY_UNITS[unit]}`
}

export function formatKyDayMonth(date: Date) {
  return `${KY_MONTHS[date.getMonth()]} ${kyDayWithSuffix(date.getDate())}`
}

function formatKyDate(date: Date) {
  return `${date.getFullYear()}-ж. ${formatKyDayMonth(date)}`
}

export function formatDate(value: string | null | undefined, language: string) {
  if (!value) return null
  if (language === 'ky') return formatKyDate(new Date(value))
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
