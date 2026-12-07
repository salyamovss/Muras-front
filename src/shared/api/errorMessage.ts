import i18n from '@/shared/i18n'

export interface ErrorBody {
  status?: number
  code?: string
  message?: string
  params?: Record<string, unknown>
  fields?: Record<string, string>
}

export function readErrorBody(body: unknown): ErrorBody {
  return body && typeof body === 'object' ? (body as ErrorBody) : {}
}

const LANGUAGE_FIELD = /^(\w+): (\w+)$/
const TRANSLATION_FIELD = /^translation (\w+)$/

// The backend lists missing fields as "ru: title", "translation ky" or "originalTitle"
function fieldLabel(field: string) {
  if (field.startsWith('en: title must')) return i18n.t('apiErrors.fields.titleLatin')
  const translation = TRANSLATION_FIELD.exec(field)
  if (translation) {
    return i18n.t('apiErrors.fields.translation', { language: translation[1].toUpperCase() })
  }
  const byLanguage = LANGUAGE_FIELD.exec(field)
  const name = byLanguage ? byLanguage[2] : field
  const label = nameLabel(name)
  return byLanguage ? `${label} (${byLanguage[1].toUpperCase()})` : label
}

// Bean validation paths look like "translations[0].title" or "names.ky"
function nameLabel(path: string) {
  const parts = path.split('.').map((part) => part.replace(/\[\d+\]$/, ''))
  for (const part of [...parts].reverse()) {
    const key = `apiErrors.fields.${part}`
    if (i18n.exists(key)) return i18n.t(key)
  }
  return parts[parts.length - 1]
}

// The backend sends the broken rule: "NotBlank", "Size:8:72", "Email", "Max:90"
function ruleText(rule: string) {
  const [name, first, second] = rule.split(':')
  switch (name) {
    case 'NotBlank':
    case 'NotNull':
    case 'NotEmpty':
      return i18n.t('apiErrors.rules.required')
    case 'Size':
    case 'Length': {
      const min = Number(first)
      const max = Number(second)
      if (min > 0 && max >= 100000) return i18n.t('apiErrors.rules.tooShort', { min })
      if (min > 0) return i18n.t('apiErrors.rules.length', { min, max })
      return i18n.t('apiErrors.rules.tooLong', { max })
    }
    case 'Email':
      return i18n.t('apiErrors.rules.email')
    case 'Pattern':
      return i18n.t('apiErrors.rules.format')
    case 'Min':
    case 'DecimalMin':
      return i18n.t('apiErrors.rules.min', { value: first })
    case 'Max':
    case 'DecimalMax':
      return i18n.t('apiErrors.rules.max', { value: first })
    default:
      return i18n.t('apiErrors.rules.invalid')
  }
}

function describeFields(fields: Record<string, string>) {
  const lines = new Map<string, string>()
  for (const [field, rule] of Object.entries(fields)) {
    const label = fieldLabel(field)
    if (!lines.has(label)) lines.set(label, `${label} (${ruleText(rule)})`)
  }
  return [...lines.values()].join(', ')
}

function formatParams(params: Record<string, unknown> = {}) {
  const result: Record<string, unknown> = { ...params }
  if (Array.isArray(params.fields)) {
    result.fields = params.fields.map((field) => fieldLabel(String(field))).join(', ')
  }
  if (typeof params.language === 'string') result.language = params.language.toUpperCase()
  return result
}

function statusMessage(status: number) {
  if (status === 0) return i18n.t('apiErrors.network')
  if (status === 502 || status === 503 || status === 504)
    return i18n.t('apiErrors.status.unavailable')
  const key = `apiErrors.status.${status >= 500 ? 500 : status}`
  return i18n.exists(key) ? i18n.t(key) : i18n.t('apiErrors.unknown')
}

export function describeApiError(status: number, body: unknown) {
  const { code, params, fields } = readErrorBody(body)
  const codeKey = `apiErrors.codes.${code}`
  if (code && i18n.exists(codeKey)) {
    if (code === 'VALIDATION_FAILED' && fields && Object.keys(fields).length > 0) {
      return i18n.t('apiErrors.invalidFields', { fields: describeFields(fields) })
    }
    return i18n.t(codeKey, formatParams(params))
  }
  return statusMessage(status)
}
