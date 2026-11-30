import { useTranslation } from 'react-i18next'
import { UI_LANGUAGES } from '@/shared/i18n'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { cx } from '@/shared/lib/cx'
import styles from './AdminLayout.module.css'

const LABELS = { ky: 'КЫР', ru: 'РУС', en: 'ENG' } as const

export function AdminLanguageSwitcher() {
  const { t, i18n } = useTranslation()
  const current = useUiLanguage()

  return (
    <div className={styles.languages} role="group" aria-label={t('nav.language')}>
      {UI_LANGUAGES.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          className={cx(styles.language, code === current && styles.languageActive)}
          aria-pressed={code === current}
          onClick={() => void i18n.changeLanguage(code)}
        >
          {LABELS[code]}
        </button>
      ))}
    </div>
  )
}
