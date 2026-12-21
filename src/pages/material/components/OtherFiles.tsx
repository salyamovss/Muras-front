import { useTranslation } from 'react-i18next'
import { publicFileUrl } from '@/features/materials/api'
import type { PublicMaterial } from '@/features/materials/types'
import { formatFileSize } from '@/shared/lib/format'
import { Icon } from '@/shared/ui'
import { MaterialViewer } from './MaterialViewer'
import { viewerKind } from './viewerKind'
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

  const readOnly = material.accessType !== 'OPEN_ACCESS'

  return (
    <section className={styles.section} aria-labelledby="other-files">
      <h2 id="other-files" className={styles.title}>
        {t('material.otherFiles')}
      </h2>
      <ul className={styles.list}>
        {files.map((file) => {
          // read-only files are shown right here, so there is no link that lets the file be saved
          const kind = readOnly ? viewerKind(file.contentType) : null
          return (
            <li key={file.id} className={styles.item}>
              <div className={styles.row}>
                <Icon name={iconOf(file.contentType)} className={styles.icon} />
                <span className={styles.name}>
                  {file.originalFileName}
                  {file.sizeBytes ? ` · ${formatFileSize(file.sizeBytes)}` : ''}
                </span>
                {!readOnly && (
                  <>
                    <a
                      href={publicFileUrl(material.slug, file.id)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {t('material.openFile')}
                    </a>
                    <a href={publicFileUrl(material.slug, file.id, true)}>
                      {t('material.download')}
                    </a>
                  </>
                )}
              </div>
              {kind && (
                <div className={styles.viewer}>
                  <MaterialViewer
                    slug={material.slug}
                    file={file}
                    kind={kind}
                    title={file.originalFileName}
                    readOnly
                  />
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
