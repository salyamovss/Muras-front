import { useTranslation } from 'react-i18next'
import { UI_LANGUAGES } from '@/shared/i18n'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { cx } from '@/shared/lib/cx'
import styles from './LanguageSwitcher.module.css'

const SHORT_LABELS = { ky: 'Кыр', ru: 'Рус', en: 'Eng' } as const

interface LanguageSwitcherProps {
  full?: boolean
  tone?: 'light' | 'dark'
}

export function LanguageSwitcher({ full, tone = 'light' }: LanguageSwitcherProps) {
  const { t, i18n } = useTranslation()
  const current = useUiLanguage()

  return (
    <div
      className={cx(styles.switcher, full && styles.full, tone === 'dark' && styles.dark)}
      role="group"
      aria-label={t('nav.language')}
    >
      {UI_LANGUAGES.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          className={cx(styles.option, code === current && styles.active)}
          aria-pressed={code === current}
          aria-label={full ? undefined : t(`languages.${code}`)}
          onClick={() => void i18n.changeLanguage(code)}
        >
          {full ? t(`languages.${code}`) : SHORT_LABELS[code]}
        </button>
      ))}
    </div>
  )
}
