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
  const key = `apiErrors.fields.${name}`
  const label = i18n.exists(key) ? i18n.t(key) : name
  return byLanguage ? `${label} (${byLanguage[1].toUpperCase()})` : label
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
  const key = `apiErrors.status.${status >= 500 ? 500 : status}`
  return i18n.exists(key) ? i18n.t(key) : i18n.t('apiErrors.unknown')
}

export function describeApiError(status: number, body: unknown) {
  const { code, params, fields } = readErrorBody(body)
  const codeKey = `apiErrors.codes.${code}`
  if (code && i18n.exists(codeKey)) {
    if (code === 'VALIDATION_FAILED' && fields && Object.keys(fields).length > 0) {
      return i18n.t('apiErrors.invalidFields', {
        fields: Object.keys(fields).map(fieldLabel).join(', '),
      })
    }
    return i18n.t(codeKey, formatParams(params))
  }
  return statusMessage(status)
}
