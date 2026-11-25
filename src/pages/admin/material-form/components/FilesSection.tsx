import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useMaterialFiles } from '@/features/admin-materials/queries'
import type { FileRole, MaterialFile, MaterialTypeCode } from '@/features/materials/types'
import { formatFileSize } from '@/shared/lib/format'
import { Button, Icon } from '@/shared/ui'
import styles from './FilesSection.module.css'

interface FilesSectionProps {
  materialId: string
  files: MaterialFile[]
  typeCode: MaterialTypeCode | null
  disabled?: boolean
}

export function FilesSection({ materialId, files, typeCode, disabled }: FilesSectionProps) {
  const { t } = useTranslation()
  const { upload, remove, progress } = useMaterialFiles(materialId)

  return (
    <div className={styles.files}>
      <FileSlot
        title={t('admin.form.mainFile')}
        hint={
          typeCode
            ? t('admin.form.detectedType', { type: t(`materialTypes.${typeCode}`) })
            : t('admin.form.mainFileHint')
        }
        accept=".pdf,.jpg,.jpeg,.png,audio/*,video/*"
        file={files.find((file) => file.fileRole === 'PRIMARY')}
        role="PRIMARY"
        disabled={disabled}
        busy={upload.isPending && upload.variables?.role === 'PRIMARY'}
        progress={progress}
        onUpload={(file) => upload.mutate({ file, role: 'PRIMARY' })}
        onRemove={(id) => remove.mutate(id)}
      />
      <FileSlot
        title={t('admin.form.cover')}
        hint={t('admin.form.coverHint')}
        accept=".jpg,.jpeg,.png"
        file={files.find((file) => file.fileRole === 'COVER')}
        role="COVER"
        disabled={disabled}
        busy={upload.isPending && upload.variables?.role === 'COVER'}
        progress={progress}
        onUpload={(file) => upload.mutate({ file, role: 'COVER' })}
        onRemove={(id) => remove.mutate(id)}
      />
      {(upload.isError || remove.isError) && (
        <p className={styles.error} role="alert">
          {(upload.error ?? remove.error)?.message ?? t('admin.common.error')}
        </p>
      )}
    </div>
  )
}

interface FileSlotProps {
  title: string
  hint: string
  accept: string
  role: FileRole
  file: MaterialFile | undefined
  disabled?: boolean
  busy: boolean
  progress: number
  onUpload: (file: File) => void
  onRemove: (id: string) => void
}

function FileSlot({
  title,
  hint,
  accept,
  file,
  disabled,
  busy,
  progress,
  onUpload,
  onRemove,
}: FileSlotProps) {
  const { t } = useTranslation()
  const input = useRef<HTMLInputElement>(null)

  return (
    <div className={styles.slot}>
      <Icon name={file ? 'document' : 'download'} className={styles.icon} />
      <div className={styles.info}>
        <p className={styles.title}>{title}</p>
        {file ? (
          <p className={styles.name}>
            {file.originalFileName}
            {file.sizeBytes ? ` · ${formatFileSize(file.sizeBytes)}` : ''}
          </p>
        ) : (
          <p className={styles.hint}>{hint}</p>
        )}
      </div>
      {!disabled && (
        <div className={styles.buttons}>
          <input
            ref={input}
            type="file"
            accept={accept}
            hidden
            onChange={(event) => {
              const selected = event.target.files?.[0]
              if (selected) onUpload(selected)
              event.target.value = ''
            }}
          />
          <Button
            variant="secondary"
            size="sm"
            disabled={busy}
            onClick={() => input.current?.click()}
          >
            {busy
              ? `${t('admin.form.uploading')} ${Math.round(progress * 100)}%`
              : file
                ? t('admin.form.replace')
                : t('admin.form.upload')}
          </Button>
          {file && (
            <Button variant="ghost" size="sm" onClick={() => onRemove(file.id)}>
              {t('admin.form.remove')}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
