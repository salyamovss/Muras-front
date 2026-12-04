import type { ReactNode } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './SectionHeader.module.css'

interface SectionHeaderProps {
  title: string
  id?: string
  eyebrow?: string
  lead?: string
  action?: ReactNode
  as?: 'h1' | 'h2'
  tone?: 'light' | 'dark'
  align?: 'start' | 'center'
}

export function SectionHeader({
  title,
  id,
  eyebrow,
  lead,
  action,
  as: Heading = 'h2',
  tone = 'light',
  align = 'start',
}: SectionHeaderProps) {
  return (
    <div
      className={cx(
        styles.header,
        tone === 'dark' && styles.dark,
        align === 'center' && styles.center,
      )}
    >
      <div>
        {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
        <Heading id={id} className={cx(styles.title, Heading === 'h1' && styles.pageTitle)}>
          {title}
        </Heading>
        {lead && <p className={styles.lead}>{lead}</p>}
      </div>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  )
}
