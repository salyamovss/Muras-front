import type { InputHTMLAttributes, ReactNode } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './Toggle.module.css'

interface ToggleProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode
  hideLabel?: boolean
}

export function Toggle({ label, hideLabel, className, ...rest }: ToggleProps) {
  return (
    <label className={cx(styles.toggle, className)}>
      <input type="checkbox" role="switch" className={styles.input} {...rest} />
      <span className={styles.track} aria-hidden="true" />
      <span className={cx(hideLabel && styles.hidden)}>{label}</span>
    </label>
  )
}
