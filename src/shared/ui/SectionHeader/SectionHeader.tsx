import type { ReactNode } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './SectionHeader.module.css'

interface SectionHeaderProps {
  title: string
  id?: string
  lead?: string
  action?: ReactNode
  as?: 'h1' | 'h2'
  tone?: 'light' | 'dark'
  className?: string
}

export function SectionHeader({
  title,
  id,
  lead,
  action,
  as: Heading = 'h2',
  tone = 'light',
  className,
}: SectionHeaderProps) {
  return (
    <div className={cx(styles.header, tone === 'dark' && styles.dark, className)}>
      <div className={styles.text}>
        <Heading id={id} className={cx(styles.title, Heading === 'h1' && styles.pageTitle)}>
          {title}
        </Heading>
        {lead && <p className={styles.lead}>{lead}</p>}
      </div>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  )
}
