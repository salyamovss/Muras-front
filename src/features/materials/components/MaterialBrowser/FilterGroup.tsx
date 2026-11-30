import type { ReactNode } from 'react'
import styles from './FilterGroup.module.css'

interface Option {
  value: string
  label: string
  icon?: ReactNode
}

interface FilterGroupProps {
  legend: string
  options: Option[]
  value: string[]
  onChange: (value: string[]) => void
}

// Checkboxes: several values in one group widen the selection, groups narrow it down
export function FilterGroup({ legend, options, value, onChange }: FilterGroupProps) {
  const toggle = (option: string) =>
    onChange(value.includes(option) ? value.filter((v) => v !== option) : [...value, option])

  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{legend}</legend>
      {options.map((option) => (
        <label key={option.value} className={styles.option}>
          <input
            type="checkbox"
            value={option.value}
            checked={value.includes(option.value)}
            onChange={() => toggle(option.value)}
            className={styles.input}
          />
          <span className={styles.box} aria-hidden="true" />
          {option.icon && <span className={styles.icon}>{option.icon}</span>}
          <span>{option.label}</span>
        </label>
      ))}
    </fieldset>
  )
}
