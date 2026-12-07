import { useTranslation } from 'react-i18next'
import { publicFileUrl } from '@/features/materials/api'
import type { PublicMaterial } from '@/features/materials/types'
import { formatFileSize } from '@/shared/lib/format'
import { Icon } from '@/shared/ui'
import styles from './OtherFiles.module.css'

const iconOf = (contentType: string) =>
  contentType.startsWith('image/')
    ? 'image'
    : contentType.startsWith('audio/')
      ? 'audio'
      : contentType.startsWith('video/')
        ? 'video'
        : 'document'

export function OtherFiles({ material }: { material: PublicMaterial }) {
  const { t } = useTranslation()
  const files = material.files?.filter((file) => file.fileRole === 'SUPPLEMENTARY') ?? []
  if (files.length === 0) return null

  const canDownload = material.accessType === 'OPEN_ACCESS'

  return (
    <section className={styles.section} aria-labelledby="other-files">
      <h2 id="other-files" className={styles.title}>
        {t('material.otherFiles')}
      </h2>
      <ul className={styles.list}>
        {files.map((file) => (
          <li key={file.id} className={styles.item}>
            <Icon name={iconOf(file.contentType)} className={styles.icon} />
            <span className={styles.name}>
              {file.originalFileName}
              {file.sizeBytes ? ` · ${formatFileSize(file.sizeBytes)}` : ''}
            </span>
            <a href={publicFileUrl(material.slug, file.id)} target="_blank" rel="noreferrer">
              {t('material.openFile')}
            </a>
            {canDownload && (
              <a href={publicFileUrl(material.slug, file.id, true)}>{t('material.download')}</a>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
