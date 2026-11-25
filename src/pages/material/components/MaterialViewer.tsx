import { useTranslation } from 'react-i18next'
import { publicFileUrl } from '@/features/materials/api'
import { MaterialCover } from '@/features/materials/components/MaterialCover/MaterialCover'
import type { PublicMaterial } from '@/features/materials/types'
import { env } from '@/shared/config/env'
import styles from './MaterialViewer.module.css'

interface MaterialViewerProps {
  material: PublicMaterial
  title: string
}

export function MaterialViewer({ material, title }: MaterialViewerProps) {
  const { t } = useTranslation()
  const file = env.useMocks ? undefined : material.files?.find((f) => f.fileRole === 'PRIMARY')

  if (!file) {
    return (
      <div className={styles.placeholder}>
        <MaterialCover material={material} size="lg" className={styles.cover} />
        <p className={styles.note}>{t('material.fileUnavailable')}</p>
      </div>
    )
  }

  const src = publicFileUrl(material.slug, file.id)

  switch (material.materialTypeCode) {
    case 'IMAGE':
      return <img src={src} alt={title} className={styles.image} />
    case 'AUDIO':
      return (
        <div className={styles.audio}>
          <MaterialCover material={material} className={styles.audioCover} />
          <audio controls preload="metadata" src={src} className={styles.audioPlayer}>
            <a href={src}>{t('material.openFile')}</a>
          </audio>
        </div>
      )
    case 'VIDEO':
      return (
        <video controls preload="metadata" src={src} className={styles.video}>
          <a href={src}>{t('material.openFile')}</a>
        </video>
      )
    default:
      return <iframe src={src} title={title} className={styles.pdf} />
  }
}
