import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import ky from './locales/ky.json'
import ru from './locales/ru.json'

export const UI_LANGUAGES = ['ky', 'ru', 'en'] as const
export type UiLanguage = (typeof UI_LANGUAGES)[number]

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      ky: { translation: ky },
      ru: { translation: ru },
      en: { translation: en },
    },
    supportedLngs: UI_LANGUAGES,
    nonExplicitSupportedLngs: true,
    fallbackLng: 'ru',
    interpolation: { escapeValue: false },
    detection: {
      // ?lang=ky opens a page in the given language, search engines use such links
      order: ['querystring', 'localStorage', 'navigator'],
      lookupQuerystring: 'lang',
      lookupLocalStorage: 'muras.lang',
      caches: ['localStorage'],
    },
  })

const setDocumentLanguage = () => {
  document.documentElement.lang = i18n.resolvedLanguage ?? 'ru'
}

setDocumentLanguage()
i18n.on('languageChanged', setDocumentLanguage)

export default i18n
