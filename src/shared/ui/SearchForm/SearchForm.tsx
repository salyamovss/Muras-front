import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { cx } from '@/shared/lib/cx'
import { Icon } from '../Icon/Icon'
import styles from './SearchForm.module.css'

interface SearchFormProps {
  defaultValue?: string
  onSearch: (value: string) => void
  tone?: 'dark' | 'light'
  submitLabel?: string
  placeholder?: string
  className?: string
}

export function SearchForm({
  defaultValue = '',
  onSearch,
  tone = 'light',
  submitLabel,
  placeholder,
  className,
}: SearchFormProps) {
  const { t } = useTranslation()
  const [value, setValue] = useState(defaultValue)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    onSearch(value.trim())
  }

  return (
    <form
      role="search"
      className={cx(styles.form, styles[tone], className)}
      onSubmit={handleSubmit}
    >
      <label className={styles.field}>
        <span className="visually-hidden">{t('search.label')}</span>
        <Icon name="search" className={styles.icon} />
        <input
          type="search"
          name="q"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={placeholder ?? t('search.placeholder')}
          className={styles.input}
          enterKeyHint="search"
        />
      </label>
      <button type="submit" className={styles.submit}>
        {submitLabel ? (
          <>
            <span className={styles.long}>{submitLabel}</span>
            <span className={styles.short}>{t('search.submit')}</span>
          </>
        ) : (
          t('search.submit')
        )}
      </button>
    </form>
  )
}
