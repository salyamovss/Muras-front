import { useRef, useState, type ChangeEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { categoryCoverUrl } from '@/features/categories/api'
import { countryCoverUrl } from '@/features/countries/api'
import type { CoverKind } from '@/features/dictionaries/api'
import { useCover } from '@/features/dictionaries/queries'
import type { DictionaryEntry } from '@/features/dictionaries/types'
import { Button } from '@/shared/ui'
import styles from './DictionariesPage.module.css'

const coverUrl = { categories: categoryCoverUrl, countries: countryCoverUrl }

export function CoverField({ kind, entry }: { kind: CoverKind; entry?: DictionaryEntry }) {
  const { t } = useTranslation()
  const cover = useCover(kind)
  const input = useRef<HTMLInputElement>(null)
  // The modal keeps the entry it was opened with, so the fresh version lives here
  const [version, setVersion] = useState(entry?.coverVersion ?? null)
  const isCountry = kind === 'countries'
  const label = t(isCountry ? 'admin.dictionaries.countryCover' : 'admin.dictionaries.cover')

  if (!entry) {
    return (
      <div className={styles.cover}>
        <span className={styles.coverLabel}>{label}</span>
        <p className={styles.muted}>
          {t(
            isCountry
              ? 'admin.dictionaries.countryCoverAfterSave'
              : 'admin.dictionaries.coverAfterSave',
          )}
        </p>
      </div>
    )
  }

  const change = (file: File | null) =>
    cover.mutate({ id: entry.key, file }, { onSuccess: (saved) => setVersion(saved.coverVersion) })

  const choose = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) change(file)
  }

  return (
    <div className={styles.cover}>
      <span className={styles.coverLabel}>{label}</span>
      <div className={styles.coverRow}>
        {version !== null ? (
          <img
            className={isCountry ? styles.coverPreviewWide : styles.coverPreview}
            src={coverUrl[kind](entry.key, version)}
            alt=""
          />
        ) : (
          <span className={isCountry ? styles.coverEmptyWide : styles.coverEmpty}>
            {t('admin.dictionaries.coverNone')}
          </span>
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
          <p className={styles.muted}>
            {t(isCountry ? 'admin.dictionaries.countryCoverHint' : 'admin.dictionaries.coverHint')}
          </p>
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
