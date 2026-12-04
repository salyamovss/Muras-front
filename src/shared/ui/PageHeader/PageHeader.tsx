import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { cx } from '@/shared/lib/cx'
import { Container } from '../Container/Container'
import styles from './PageHeader.module.css'

interface Crumb {
  to: string
  label: string
}

interface PageHeaderProps {
  title: ReactNode
  crumbs?: Crumb[]
  lead?: ReactNode
  meta?: ReactNode
  children?: ReactNode
  narrow?: boolean
  className?: string
}

export function PageHeader({
  title,
  crumbs,
  lead,
  meta,
  children,
  narrow,
  className,
}: PageHeaderProps) {
  const { t } = useTranslation()

  return (
    <header className={cx(styles.header, className)}>
      <Container narrow={narrow}>
        {crumbs && crumbs.length > 0 && (
          <Breadcrumbs items={crumbs} label={t('material.breadcrumbs')} />
        )}
        <h1 className={styles.title}>{title}</h1>
        {meta && <p className={styles.meta}>{meta}</p>}
        {lead && <p className={styles.lead}>{lead}</p>}
        {children && <div className={styles.extra}>{children}</div>}
      </Container>
    </header>
  )
}

export function Breadcrumbs({ items, label }: { items: Crumb[]; label: string }) {
  return (
    <nav aria-label={label}>
      <ol className={styles.crumbs}>
        {items.map((item) => (
          <li key={item.to}>
            <Link to={item.to}>{item.label}</Link>
          </li>
        ))}
      </ol>
    </nav>
  )
}
