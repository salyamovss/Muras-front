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
  showType?: boolean
  className?: string
}

export function MaterialCover({
  material,
  size = 'md',
  showType = true,
  className,
}: MaterialCoverProps) {
  const { t } = useTranslation()
  const type = material.materialTypeCode
  const cover =
    material.files?.find((file) => file.fileRole === 'COVER') ??
    (type === 'IMAGE' ? material.files?.find((file) => file.fileRole === 'PRIMARY') : undefined)

  if (cover && !env.useMocks) {
    return (
      <div className={cx(styles.cover, styles[size], className)}>
        <img
          src={publicFileUrl(material.slug, cover.id)}
          alt=""
          loading="lazy"
          className={styles.image}
        />
      </div>
    )
  }

  return (
    <div className={cx(styles.cover, styles[size], styles[type], className)}>
      <Ornament className={styles.pattern} />
      {showType ? (
        <span className={styles.type}>
          <Icon name={materialTypeIcon[type]} size={18} />
          {t(`materialTypes.${type}`)}
        </span>
      ) : (
        <Icon name={materialTypeIcon[type]} size={22} className={styles.typeIcon} />
      )}
      {material.yearOrPeriod && <span className={styles.year}>{material.yearOrPeriod}</span>}
    </div>
  )
}
