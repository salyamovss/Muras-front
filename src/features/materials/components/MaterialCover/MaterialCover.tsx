import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { env } from '@/shared/config/env'
import { cx } from '@/shared/lib/cx'
import { Icon, Ornament } from '@/shared/ui'
import { publicFileUrl } from '../../api'
import { materialTypeIcon } from '../../lib/materialTypeIcon'
import type { PublicMaterial } from '../../types'
import styles from './MaterialCover.module.css'

interface MaterialCoverProps {
  material: Pick<PublicMaterial, 'slug' | 'materialTypeCode' | 'yearOrPeriod' | 'files'>
  size?: 'md' | 'lg'
  className?: string
}

export function MaterialCover({ material, size = 'md', className }: MaterialCoverProps) {
  const { t } = useTranslation()
  const [broken, setBroken] = useState(false)
  const type = material.materialTypeCode
  const cover =
    material.files?.find((file) => file.fileRole === 'COVER') ??
    (type === 'IMAGE' ? material.files?.find((file) => file.fileRole === 'PRIMARY') : undefined)

  if (cover && !env.useMocks && !broken) {
    return (
      <div className={cx(styles.cover, styles.photo, styles[size], className)}>
        <img
          src={publicFileUrl(material.slug, cover.id)}
          alt=""
          loading="lazy"
          className={styles.image}
          onError={() => setBroken(true)}
        />
      </div>
    )
  }

  // No picture yet: a plain archive label with the format and the date
  return (
    <div className={cx(styles.cover, styles.placeholder, styles[size], className)} data-type={type}>
      <span className={styles.frame} aria-hidden="true">
        <span className={styles.type}>
          <Icon name={materialTypeIcon[type]} size={18} />
          {t(`materialTypes.${type}`)}
        </span>
        {material.yearOrPeriod && <span className={styles.year}>{material.yearOrPeriod}</span>}
      </span>
      <Ornament className={styles.band} />
    </div>
  )
}
