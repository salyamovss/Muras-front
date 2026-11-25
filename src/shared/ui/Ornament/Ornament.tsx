import { useId } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './Ornament.module.css'

interface OrnamentProps {
  className?: string
}

// A repeating band of the ram's horn motif (кочкор мүйүз), shared by felt and embroidery
// traditions across the region.
export function Ornament({ className }: OrnamentProps) {
  const id = useId()
  return (
    <svg className={cx(styles.band, className)} aria-hidden="true" focusable="false">
      <defs>
        <pattern id={id} width="48" height="28" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M24 26v-9.5" />
            <path d="M24 16.5c0-6.4-7.6-9.6-11.8-5.6-3 2.9-1 7.4 2.4 6.6 2.3-.6 2.4-3.6.4-4.1" />
            <path d="M24 16.5c0-6.4 7.6-9.6 11.8-5.6 3 2.9 1 7.4-2.4 6.6-2.3-.6-2.4-3.6-.4-4.1" />
            <path d="M0 26h48" />
            <path d="M0 21.5 2.5 24 0 26.5M48 21.5 45.5 24l2.5 2.5" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}
