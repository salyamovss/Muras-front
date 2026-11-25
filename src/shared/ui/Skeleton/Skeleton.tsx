import type { CSSProperties } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './Skeleton.module.css'

interface SkeletonProps {
  width?: CSSProperties['width']
  height?: CSSProperties['height']
  className?: string
}

export function Skeleton({ width = '100%', height = '1em', className }: SkeletonProps) {
  return <span className={cx(styles.skeleton, className)} style={{ width, height }} />
}
