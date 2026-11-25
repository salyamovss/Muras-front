import { useId, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import styles from './FilterGroup.module.css'

interface Option {
  value: string
  label: string
  icon?: ReactNode
}

interface FilterGroupProps {
  legend: string
  options: Option[]
  value: string | undefined
  onChange: (value: string | undefined) => void
}

export function FilterGroup({ legend, options, value, onChange }: FilterGroupProps) {
  const { t } = useTranslation()
  const name = useId()
  const all: Option = { value: '', label: t('filters.all') }

  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{legend}</legend>
      {[all, ...options].map((option) => (
        <label key={option.value} className={styles.option}>
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={(value ?? '') === option.value}
            onChange={() => onChange(option.value || undefined)}
            className={styles.input}
          />
          {option.icon && <span className={styles.icon}>{option.icon}</span>}
          <span>{option.label}</span>
        </label>
      ))}
    </fieldset>
  )
}
