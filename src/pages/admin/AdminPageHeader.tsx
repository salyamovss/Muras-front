import type { ReactNode } from 'react'
import styles from './AdminPageHeader.module.css'

interface AdminPageHeaderProps {
  title: string
  lead?: string
  actions?: ReactNode
  children?: ReactNode
}

export function AdminPageHeader({ title, lead, actions, children }: AdminPageHeaderProps) {
  return (
    <header className={styles.header}>
      {children}
      <div className={styles.row}>
        <div>
          <h1 className={styles.title}>{title}</h1>
          {lead && <p className={styles.lead}>{lead}</p>}
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
    </header>
  )
}
