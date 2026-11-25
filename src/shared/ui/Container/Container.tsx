import type { ElementType, ReactNode } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './Container.module.css'

interface ContainerProps {
  as?: ElementType
  narrow?: boolean
  className?: string
  children: ReactNode
}

export function Container({ as: Tag = 'div', narrow, className, children }: ContainerProps) {
  return <Tag className={cx(styles.container, narrow && styles.narrow, className)}>{children}</Tag>
}
