import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { RequireAuth } from '@/features/auth/components/RequireAuth'
import { useStorageUsage } from '@/features/storage/queries'
import type { DiskUsage, LargeFile, StorageTypeUsage } from '@/features/storage/types'
import { adminPaths } from '@/layouts/AdminLayout/adminNav'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { cx } from '@/shared/lib/cx'
import { formatDate, formatFileSize } from '@/shared/lib/format'
import { pickName } from '@/shared/lib/translations'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { ErrorState, Panel } from '@/shared/ui'
import { AdminPageHeader } from '../AdminPageHeader'
import table from '../adminTable.module.css'
import styles from './StoragePage.module.css'

const size = (bytes: number | null | undefined) => (bytes ? formatFileSize(bytes) : '0 B')

const percent = (part: number, whole: number) =>
  whole > 0 ? Math.min(100, Math.round((part / whole) * 1000) / 10) : 0

function Storage() {
  const { t } = useTranslation()
  const usage = useStorageUsage()
  useDocumentTitle(t('admin.storage.title'))

  const header = <AdminPageHeader title={t('admin.storage.title')} lead={t('admin.storage.lead')} />

  if (usage.isError) {
    return (
      <>
        {header}
        <ErrorState onRetry={() => void usage.refetch()} />
      </>
    )
  }

  const data = usage.data

  return (
    <>
      {header}

      {data?.disk?.lowSpace && (
        <p className={styles.warning} role="alert">
          {t('admin.storage.lowSpace', { free: size(data.disk.freeBytes) })}
        </p>
      )}

      <Panel title={t('admin.storage.disk')} className={styles.panel}>
        {!data ? (
          <p className={styles.empty}>{t('admin.common.loading')}</p>
        ) : data.disk ? (
          <DiskBar disk={data.disk} filesBytes={data.filesBytes} filesCount={data.filesCount} />
        ) : (
          <p className={styles.empty}>{t('admin.storage.diskUnknown')}</p>
        )}
      </Panel>

      <div className={styles.stats}>
        <Stat
          label={t('admin.storage.database')}
          value={data && (data.databaseBytes == null ? '–' : size(data.databaseBytes))}
          hint={t('admin.storage.databaseHint')}
        />
        <Stat
          label={t('admin.storage.deleted')}
          value={data && size(data.deletedMaterialsBytes)}
          hint={t('admin.storage.deletedHint')}
        />
      </div>

      <Panel title={t('admin.storage.byType')} className={styles.panel}>
        {data && <TypeBreakdown types={data.byType} total={data.filesBytes} />}
      </Panel>

      <Panel
        title={t('admin.storage.largest')}
        description={t('admin.storage.largestHint')}
        className={styles.panel}
      >
        {data?.largestFiles.length ? (
          <LargestFiles files={data.largestFiles} />
        ) : (
          <p className={styles.empty}>
            {data ? t('admin.storage.noFiles') : t('admin.common.loading')}
          </p>
        )}
      </Panel>
    </>
  )
}

function DiskBar({
  disk,
  filesBytes,
  filesCount,
}: {
  disk: DiskUsage
  filesBytes: number
  filesCount: number
}) {
  const { t } = useTranslation()
  const usedPercent = percent(disk.usedBytes, disk.totalBytes)
  const filesPercent = Math.min(usedPercent, percent(filesBytes, disk.totalBytes))

  return (
    <>
      <div
        className={styles.bar}
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={usedPercent}
        aria-label={t('admin.storage.used')}
      >
        <span
          className={cx(styles.barOther, disk.lowSpace && styles.barLow)}
          style={{ width: `${usedPercent}%` }}
        />
        <span className={styles.barFiles} style={{ width: `${filesPercent}%` }} />
      </div>

      <dl className={styles.diskNumbers}>
        <div>
          <dt>
            <i className={cx(styles.dot, styles.dotFiles)} />
            {t('admin.storage.files')}
          </dt>
          <dd>
            {size(filesBytes)} <span>({t('admin.storage.filesCount', { count: filesCount })})</span>
          </dd>
        </div>
        <div>
          <dt>
            <i className={cx(styles.dot, styles.dotOther)} />
            {t('admin.storage.used')}
          </dt>
          <dd>
            {size(disk.usedBytes)} <span>({usedPercent}%)</span>
          </dd>
        </div>
        <div>
          <dt>
            <i className={styles.dot} />
            {t('admin.storage.free')}
          </dt>
          <dd className={cx(disk.lowSpace && styles.low)}>{size(disk.freeBytes)}</dd>
        </div>
        <div>
          <dt>{t('admin.storage.total')}</dt>
          <dd>{size(disk.totalBytes)}</dd>
        </div>
      </dl>
    </>
  )
}

function TypeBreakdown({ types, total }: { types: StorageTypeUsage[]; total: number }) {
  const { t } = useTranslation()
  const visible = types.filter((type) => type.count > 0 || type.type !== 'OTHER')

  return (
    <ul className={styles.types}>
      {visible.map((type) => (
        <li key={type.type} className={styles.type}>
          <span className={styles.typeName}>{t(`admin.storage.types.${type.type}`)}</span>
          <span className={styles.typeBar}>
            <span style={{ width: `${percent(type.bytes, total)}%` }} />
          </span>
          <span className={styles.typeSize}>{size(type.bytes)}</span>
          <span className={styles.typeCount}>
            {t('admin.storage.filesCount', { count: type.count })}
          </span>
        </li>
      ))}
    </ul>
  )
}

function LargestFiles({ files }: { files: LargeFile[] }) {
  const { t } = useTranslation()
  const language = useUiLanguage()

  return (
    <div className={table.wrapper}>
      <table className={table.table}>
        <thead>
          <tr>
            <th>{t('admin.storage.columns.material')}</th>
            <th>{t('admin.storage.columns.file')}</th>
            <th>{t('admin.storage.columns.size')}</th>
            <th>{t('admin.storage.columns.uploaded')}</th>
          </tr>
        </thead>
        <tbody>
          {files.map((file) => {
            const title = pickName(file.materialTitles, language, t('admin.storage.untitled'))
            return (
              <tr key={file.fileId}>
                <td className={table.titleCell}>
                  {file.materialDeleted ? (
                    <span className={table.title}>{title}</span>
                  ) : (
                    <Link to={adminPaths.material(file.materialId)} className={table.title}>
                      {title}
                    </Link>
                  )}
                  <span className={table.sub}>
                    {file.materialDeleted ? (
                      <span className={cx(table.badge, table.badgeOff)}>
                        {t('admin.storage.materialDeleted')}
                      </span>
                    ) : (
                      t(`admin.status.${file.materialStatus}`)
                    )}
                  </span>
                </td>
                <td data-label={t('admin.storage.columns.file')}>
                  <span className={cx(table.stack, styles.fileName)}>
                    {file.fileName}
                    <span className={table.sub}>{t(`admin.storage.roles.${file.fileRole}`)}</span>
                  </span>
                </td>
                <td data-label={t('admin.storage.columns.size')} className={table.number}>
                  <strong>{size(file.sizeBytes)}</strong>
                </td>
                <td data-label={t('admin.storage.columns.uploaded')} className={table.muted}>
                  {formatDate(file.createdAt, language)}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function Stat({ label, value, hint }: { label: string; value?: string | null; hint?: string }) {
  return (
    <div className={styles.stat}>
      <p className={styles.statLabel}>{label}</p>
      <p className={styles.statValue}>{value ?? '–'}</p>
      {hint && <p className={styles.statHint}>{hint}</p>}
    </div>
  )
}

export default function StoragePage() {
  return <RequireAuth permission="STORAGE_VIEW">{() => <Storage />}</RequireAuth>
}
