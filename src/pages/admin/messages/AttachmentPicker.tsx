import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { ATTACHMENT_LIMITS } from '@/features/messages/types'
import { formatFileSize } from '@/shared/lib/format'
import { Button } from '@/shared/ui'
import styles from './MessagesPage.module.css'

interface AttachmentPickerProps {
  files: File[]
  onChange: (files: File[]) => void
  error?: string
}

export function AttachmentPicker({ files, onChange, error }: AttachmentPickerProps) {
  const { t } = useTranslation()
  const fileInput = useRef<HTMLInputElement>(null)

  return (
    <div className={styles.attachments}>
      <input
        ref={fileInput}
        type="file"
        multiple
        hidden
        accept={ATTACHMENT_LIMITS.accept}
        onChange={(event) => {
          onChange([...files, ...Array.from(event.target.files ?? [])])
          event.target.value = ''
        }}
      />
      {files.length > 0 && (
        <ul className={styles.files}>
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`}>
              <span className={styles.fileName}>{file.name}</span>
              <span className={styles.meta}>{formatFileSize(file.size)}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onChange(files.filter((_, i) => i !== index))}
              >
                {t('admin.form.remove')}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <div>
        <Button
          variant="secondary"
          size="sm"
          disabled={files.length >= ATTACHMENT_LIMITS.maxFiles}
          onClick={() => fileInput.current?.click()}
        >
          {t('admin.messages.attach')}
        </Button>
        <p className={styles.hint}>{t('admin.messages.attachHint')}</p>
      </div>
      {error && <p className={styles.error}>{error}</p>}
    </div>
  )
}
