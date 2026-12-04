import type { HTMLAttributes } from 'react'
import { Skeleton } from '@/shared/ui'
import styles from './MaterialGrid.module.css'

export function MaterialGrid({ children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...props} className={styles.grid}>
      {children}
    </div>
  )
}

function MaterialGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className={styles.grid} aria-busy="true">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={styles.placeholder}>
          <Skeleton className={styles.cover} height="auto" />
          <Skeleton width="40%" height="0.8em" />
          <Skeleton width="85%" height="1.2em" />
          <Skeleton width="55%" height="0.9em" />
        </div>
      ))}
    </div>
  )
}

MaterialGrid.Skeleton = MaterialGridSkeleton
