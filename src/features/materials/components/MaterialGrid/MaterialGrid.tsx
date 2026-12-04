import type { CSSProperties, ReactNode } from 'react'
import { Skeleton } from '@/shared/ui'
import styles from './MaterialGrid.module.css'

interface MaterialGridProps {
  children: ReactNode
  columns?: 3 | 4
}

export function MaterialGrid({ children, columns = 4 }: MaterialGridProps) {
  return (
    <div className={styles.grid} style={{ '--columns': columns } as CSSProperties}>
      {children}
    </div>
  )
}

function MaterialGridSkeleton({ count = 8, columns = 4 }: { count?: number; columns?: 3 | 4 }) {
  return (
    <div className={styles.grid} style={{ '--columns': columns } as CSSProperties} aria-busy="true">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={styles.placeholder}>
          <Skeleton className={styles.cover} height="auto" />
          <Skeleton width="35%" height="0.7em" />
          <Skeleton width="85%" height="1.2em" />
          <Skeleton width="55%" height="0.9em" />
        </div>
      ))}
    </div>
  )
}

MaterialGrid.Skeleton = MaterialGridSkeleton
