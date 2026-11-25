import { useTranslation } from 'react-i18next'
import { UI_LANGUAGES, type UiLanguage } from '.'

export function useUiLanguage(): UiLanguage {
  const { i18n } = useTranslation()
  const language = i18n.resolvedLanguage
  return UI_LANGUAGES.find((code) => code === language) ?? 'ru'
}
