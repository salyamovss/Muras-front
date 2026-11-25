import { useTranslation } from 'react-i18next'
import { cx } from '@/shared/lib/cx'
import styles from './VersionTabs.module.css'

export interface Version {
  key: string
  label: string
}

interface VersionTabsProps {
  versions: Version[]
  current: string
  onChange: (key: string) => void
}

export function VersionTabs({ versions, current, onChange }: VersionTabsProps) {
  const { t } = useTranslation()
  if (versions.length < 2) return null

  return (
    <div className={styles.tabs} role="group" aria-label={t('material.versions')}>
      {versions.map((version) => (
        <button
          key={version.key}
          type="button"
          className={cx(styles.tab, version.key === current && styles.active)}
          aria-pressed={version.key === current}
          onClick={() => onChange(version.key)}
        >
          {version.label}
        </button>
      ))}
    </div>
  )
}
