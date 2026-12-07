import { useRef, useState, type DragEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useQueryClient } from '@tanstack/react-query'
import * as api from '@/features/admin-materials/api'
import { adminMaterialKeys } from '@/features/admin-materials/queries'
import type { FileRole, MaterialFile, MaterialTypeCode } from '@/features/materials/types'
import { cx } from '@/shared/lib/cx'
import { formatFileSize } from '@/shared/lib/format'
import { Button, Icon } from '@/shared/ui'
import styles from './FilesSection.module.css'

interface FilesSectionProps {
  materialId?: string
  files: MaterialFile[]
  typeCode: MaterialTypeCode | null
  disabled?: boolean
  // a new material has no id yet: the form saves a draft before the first upload
  ensureMaterial: (firstFile: File) => Promise<string | null>
  mainError?: string
  coverError?: string
}

interface UploadState {
  index: number
  total: number
  name: string
  progress: number
}

const ACCEPT = '.pdf,.jpg,.jpeg,.png,audio/*,video/*'
const ROLE_ORDER: Record<FileRole, number> = { PRIMARY: 0, COVER: 1, SUPPLEMENTARY: 2 }

const isImage = (file: MaterialFile) => file.contentType.startsWith('image/')

export function FilesSection({
  materialId,
  files,
  typeCode,
  disabled,
  ensureMaterial,
  mainError,
  coverError,
}: FilesSectionProps) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const input = useRef<HTMLInputElement>(null)
  const coverInput = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState<UploadState | null>(null)
  const [busyFile, setBusyFile] = useState<string | null>(null)
  const [errors, setErrors] = useState<string[]>([])
  const [dragging, setDragging] = useState(false)

  const refresh = (id: string) =>
    queryClient.invalidateQueries({ queryKey: adminMaterialKeys.detail(id) })

  const uploadAll = async (selected: File[]) => {
    if (selected.length === 0 || uploading) return
    setErrors([])
    const id = materialId ?? (await ensureMaterial(selected[0]))
    if (!id) return

    let hasPrimary = files.some((file) => file.fileRole === 'PRIMARY')
    const failed: string[] = []
    for (const [index, file] of selected.entries()) {
      setUploading({ index, total: selected.length, name: file.name, progress: 0 })
      try {
        await api.uploadMaterialFile(id, file, hasPrimary ? 'SUPPLEMENTARY' : 'PRIMARY', (share) =>
          setUploading((state) => state && { ...state, progress: share }),
        )
        hasPrimary = true
      } catch (error) {
        failed.push(`${file.name}: ${(error as Error).message || t('admin.common.error')}`)
      }
    }
    setUploading(null)
    setErrors(failed)
    await refresh(id)
  }

  const run = async (fileId: string, action: (id: string) => Promise<unknown>) => {
    if (!materialId) return
    setErrors([])
    setBusyFile(fileId)
    try {
      await action(materialId)
    } catch (error) {
      setErrors([(error as Error).message || t('admin.common.error')])
    } finally {
      setBusyFile(null)
      await refresh(materialId)
    }
  }

  const uploadCover = async (file: File) => {
    if (!materialId || uploading) return
    setErrors([])
    setUploading({ index: 0, total: 1, name: file.name, progress: 0 })
    try {
      await api.uploadMaterialFile(materialId, file, 'COVER', (share) =>
        setUploading((state) => state && { ...state, progress: share }),
      )
    } catch (error) {
      setErrors([`${file.name}: ${(error as Error).message || t('admin.common.error')}`])
    }
    setUploading(null)
    await refresh(materialId)
  }

  const primary = files.find((file) => file.fileRole === 'PRIMARY')
  const cover = files.find((file) => file.fileRole === 'COVER')

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    if (!disabled) void uploadAll(Array.from(event.dataTransfer.files))
  }

  const sorted = [...files].sort(
    (a, b) =>
      ROLE_ORDER[a.fileRole] - ROLE_ORDER[b.fileRole] || a.createdAt.localeCompare(b.createdAt),
  )

  return (
    <div className={styles.files}>
      {!disabled && (
        <div
          className={cx(styles.drop, dragging && styles.dragging, mainError && styles.invalid)}
          data-invalid={Boolean(mainError) || undefined}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <Icon name="download" size={32} className={styles.dropIcon} />
          <p className={styles.dropTitle}>{t('admin.files.dropTitle')}</p>
          <p className={styles.hint}>{t('admin.files.dropHint')}</p>
          <input
            ref={input}
            type="file"
            accept={ACCEPT}
            multiple
            hidden
            onChange={(event) => {
              const selected = Array.from(event.target.files ?? [])
              event.target.value = ''
              void uploadAll(selected)
            }}
          />
          <Button disabled={Boolean(uploading)} onClick={() => input.current?.click()}>
            {t('admin.files.choose')}
          </Button>
          {mainError && <p className={styles.fieldError}>{t('admin.files.mainRequired')}</p>}
          {uploading && (
            <div className={styles.progress} role="status">
              <p>
                {t('admin.files.uploading', {
                  current: uploading.index + 1,
                  total: uploading.total,
                  name: uploading.name,
                })}
              </p>
              <div className={styles.bar}>
                <span style={{ width: `${Math.round(uploading.progress * 100)}%` }} />
              </div>
            </div>
          )}
        </div>
      )}

      {primary && (
        <div
          className={cx(styles.cover, coverError && styles.invalid)}
          data-invalid={Boolean(coverError) || undefined}
        >
          <Icon name="image" size={28} className={styles.dropIcon} />
          <div className={styles.info}>
            <p className={styles.coverTitle}>{t('admin.files.coverTitle')} *</p>
            <p className={styles.hint}>
              {cover
                ? cover.originalFileName
                : isImage(primary)
                  ? t('admin.files.coverFromMain')
                  : t('admin.files.coverHint')}
            </p>
            {coverError && <p className={styles.fieldError}>{t('admin.files.coverRequired')}</p>}
          </div>
          {!disabled && !isImage(primary) && (
            <>
              <input
                ref={coverInput}
                type="file"
                accept=".jpg,.jpeg,.png"
                hidden
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  event.target.value = ''
                  if (file) void uploadCover(file)
                }}
              />
              <Button
                variant="secondary"
                disabled={Boolean(uploading)}
                onClick={() => coverInput.current?.click()}
              >
                {cover ? t('admin.files.replaceCover') : t('admin.files.uploadCover')}
              </Button>
            </>
          )}
        </div>
      )}

      {errors.length > 0 && (
        <div className={styles.error} role="alert">
          <p>{t('admin.files.failed')}</p>
          <ul>
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {sorted.length > 0 ? (
        <ul className={styles.list}>
          {sorted.map((file) => (
            <li
              key={file.id}
              className={cx(styles.item, file.fileRole === 'PRIMARY' && styles.main)}
            >
              <Icon name={isImage(file) ? 'image' : 'document'} className={styles.icon} />
              <div className={styles.info}>
                <span className={cx(styles.role, styles[file.fileRole])}>
                  {t(`admin.files.roles.${file.fileRole}`)}
                  {file.fileRole === 'PRIMARY' && typeCode
                    ? ` · ${t(`materialTypes.${typeCode}`)}`
                    : ''}
                </span>
                <p className={styles.name}>
                  {file.originalFileName}
                  {file.sizeBytes ? ` · ${formatFileSize(file.sizeBytes)}` : ''}
                </p>
              </div>
              <div className={styles.buttons}>
                <Button
                  variant="ghost"
                  disabled={!materialId}
                  onClick={() => materialId && void api.openAdminFile(materialId, file.id)}
                >
                  {t('admin.files.open')}
                </Button>
                {!disabled && file.fileRole !== 'PRIMARY' && (
                  <Button
                    variant="secondary"
                    disabled={busyFile !== null}
                    onClick={() =>
                      void run(file.id, (id) => api.changeMaterialFileRole(id, file.id, 'PRIMARY'))
                    }
                  >
                    {t('admin.files.makeMain')}
                  </Button>
                )}
                {!disabled && file.fileRole === 'SUPPLEMENTARY' && isImage(file) && (
                  <Button
                    variant="secondary"
                    disabled={busyFile !== null}
                    onClick={() =>
                      void run(file.id, (id) => api.changeMaterialFileRole(id, file.id, 'COVER'))
                    }
                  >
                    {t('admin.files.makeCover')}
                  </Button>
                )}
                {!disabled && (
                  <Button
                    variant="ghost"
                    disabled={busyFile !== null}
                    onClick={() => void run(file.id, (id) => api.deleteMaterialFile(id, file.id))}
                  >
                    {t('admin.files.remove')}
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        disabled && <p className={styles.hint}>{t('admin.files.none')}</p>
      )}
    </div>
  )
}
