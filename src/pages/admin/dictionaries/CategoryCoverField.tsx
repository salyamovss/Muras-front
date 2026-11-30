import { useRef, useState, type ChangeEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { categoryCoverUrl } from '@/features/categories/api'
import { useCategoryCover } from '@/features/dictionaries/queries'
import type { DictionaryEntry } from '@/features/dictionaries/types'
import { Button } from '@/shared/ui'
import styles from './DictionariesPage.module.css'

export function CategoryCoverField({ entry }: { entry?: DictionaryEntry }) {
  const { t } = useTranslation()
  const cover = useCategoryCover()
  const input = useRef<HTMLInputElement>(null)
  // The modal keeps the entry it was opened with, so the fresh version lives here
  const [version, setVersion] = useState(entry?.coverVersion ?? null)

  if (!entry) {
    return (
      <div className={styles.cover}>
        <span className={styles.coverLabel}>{t('admin.dictionaries.cover')}</span>
        <p className={styles.muted}>{t('admin.dictionaries.coverAfterSave')}</p>
      </div>
    )
  }

  const change = (file: File | null) =>
    cover.mutate(
      { id: entry.key, file },
      { onSuccess: (category) => setVersion(category.coverVersion) },
    )

  const choose = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) change(file)
  }

  return (
    <div className={styles.cover}>
      <span className={styles.coverLabel}>{t('admin.dictionaries.cover')}</span>
      <div className={styles.coverRow}>
        {version !== null ? (
          <img className={styles.coverPreview} src={categoryCoverUrl(entry.key, version)} alt="" />
        ) : (
          <span className={styles.coverEmpty}>{t('admin.dictionaries.coverNone')}</span>
        )}
        <div className={styles.coverActions}>
          <input
            ref={input}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            hidden
            onChange={choose}
          />
          <Button
            variant="secondary"
            disabled={cover.isPending}
            onClick={() => input.current?.click()}
          >
            {cover.isPending
              ? t('admin.dictionaries.coverUploading')
              : version !== null
                ? t('admin.dictionaries.coverReplace')
                : t('admin.dictionaries.coverUpload')}
          </Button>
          {version !== null && (
            <Button variant="secondary" disabled={cover.isPending} onClick={() => change(null)}>
              {t('admin.dictionaries.coverDelete')}
            </Button>
          )}
          <p className={styles.muted}>{t('admin.dictionaries.coverHint')}</p>
        </div>
      </div>
      {cover.isError && (
        <p className={styles.error} role="alert">
          {cover.error.message}
        </p>
      )}
    </div>
  )
}
