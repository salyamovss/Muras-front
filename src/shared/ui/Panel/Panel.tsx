import type { ReactNode } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './Panel.module.css'

interface PanelProps {
  title?: string
  description?: string
  actions?: ReactNode
  tone?: 'white' | 'warm'
  className?: string
  children: ReactNode
}

export function Panel({
  title,
  description,
  actions,
  tone = 'white',
  className,
  children,
}: PanelProps) {
  return (
    <section className={cx(styles.panel, styles[tone], className)}>
      {(title || actions) && (
        <header className={styles.header}>
          <div>
            {title && <h2 className={styles.title}>{title}</h2>}
            {description && <p className={styles.description}>{description}</p>}
          </div>
          {actions}
        </header>
      )}
      {children}
    </section>
  )
}
