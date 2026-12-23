import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { UI_LANGUAGES } from '@/shared/i18n'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { Icon } from '@/shared/ui'
import styles from './LanguageSwitcher.module.css'

const SHORT_LABELS = { ky: 'Кыр', ru: 'Рус', en: 'Eng' } as const

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation()
  const current = useUiLanguage()
  const [params, setParams] = useSearchParams()

  const change = (language: string) => {
    void i18n.changeLanguage(language)
    // otherwise ?lang from the link would bring the old language back after a reload
    if (params.has('lang')) {
      const next = new URLSearchParams(params)
      next.delete('lang')
      setParams(next, { replace: true, preventScrollReset: true })
    }
  }

  return (
    <label className={styles.compact}>
      <Icon name="globe" size={16} />
      <select
        value={current}
        aria-label={t('nav.language')}
        className={styles.select}
        onChange={(event) => change(event.target.value)}
      >
        {UI_LANGUAGES.map((code) => (
          <option key={code} value={code} lang={code}>
            {SHORT_LABELS[code]}
          </option>
        ))}
      </select>
      <Icon name="chevronDown" size={14} className={styles.chevron} />
    </label>
  )
}
