import styles from './BrandMark.module.css'

export const BRAND_NAME = 'Aigine Heritage'

export function BrandMark({ className }: { className?: string }) {
  const cls = className ? `${styles.brand} ${className}` : styles.brand

  return (
    <span className={cls} aria-hidden="true">
      <span className={styles.mark}>A</span>
      <span className={styles.text}>
        <span className={styles.name}>Aigine</span>
        <span className={styles.subtitle}>Heritage</span>
      </span>
    </span>
  )
}
