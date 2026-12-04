import { useTranslation } from 'react-i18next'
import { UI_LANGUAGES } from '@/shared/i18n'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { Icon } from '@/shared/ui'
import styles from './AdminLayout.module.css'

const LABELS = { ky: 'Кыр', ru: 'Рус', en: 'Eng' } as const

export function AdminLanguageSwitcher() {
  const { t, i18n } = useTranslation()
  const current = useUiLanguage()

  return (
    <label className={styles.languages}>
      <Icon name="globe" size={16} />
      <select
        value={current}
        aria-label={t('nav.language')}
        className={styles.languageSelect}
        onChange={(event) => void i18n.changeLanguage(event.target.value)}
      >
        {UI_LANGUAGES.map((code) => (
          <option key={code} value={code} lang={code}>
            {LABELS[code]}
          </option>
        ))}
      </select>
      <Icon name="chevronDown" size={14} className={styles.languageChevron} />
    </label>
  )
}
