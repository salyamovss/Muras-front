import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useFromHere } from '@/features/admin-materials/backLink'
import { RequireAuth } from '@/features/auth/components/RequireAuth'
import { canSuperadminEdit } from '@/features/admin-materials/lib'
import { usePurge, useStorageUsage } from '@/features/storage/queries'
import type { DiskUsage, LargeFile, StorageTypeUsage } from '@/features/storage/types'
import { adminPaths } from '@/layouts/AdminLayout/adminNav'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { cx } from '@/shared/lib/cx'
import { formatDate, formatFileSize } from '@/shared/lib/format'
import { pickName } from '@/shared/lib/translations'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { Button, ButtonLink, ErrorState, Modal, Panel } from '@/shared/ui'
import { AdminPageHeader } from '../AdminPageHeader'
import table from '../adminTable.module.css'
import styles from './StoragePage.module.css'

const size = (bytes: number | null | undefined) => (bytes ? formatFileSize(bytes) : '0 B')

const percent = (part: number, whole: number) =>
  whole > 0 ? Math.min(100, Math.round((part / whole) * 1000) / 10) : 0

interface PurgeTarget {
  id: string | null
  title: string
}

function Storage({ canManage }: { canManage: boolean }) {
  const { t } = useTranslation()
  const usage = useStorageUsage()
  const purge = usePurge()
  const [target, setTarget] = useState<PurgeTarget | null>(null)
  const [freed, setFreed] = useState<string | null>(null)
  useDocumentTitle(t('admin.storage.title'))

  const closeDialog = () => {
    setTarget(null)
    purge.reset()
  }

  const confirmPurge = () => {
    if (!target) return
    purge.mutate(target.id, {
      onSuccess: (result) => {
        setTarget(null)
        setFreed(
          t('admin.storage.purge.done', {
            size: size(result.freedBytes),
            count: result.materials,
          }),
        )
      },
    })
  }

  const header = <AdminPageHeader title={t('admin.storage.title')} />

  if (usage.isError) {
    return (
      <>
        {header}
        <ErrorState error={usage.error} onRetry={() => void usage.refetch()} />
      </>
    )
  }

  const data = usage.data

  return (
    <>
      {header}

      {freed && (
        <p className={styles.done} role="status">
          {freed}
        </p>
      )}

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
        />
        <Stat
          label={t('admin.storage.deleted')}
          value={data && size(data.deletedMaterialsBytes)}
          action={
            canManage && data && data.deletedMaterialsBytes > 0 ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setTarget({ id: null, title: '' })}
              >
                {t('admin.storage.purge.clear')}
              </Button>
            ) : null
          }
        />
      </div>

      <Panel title={t('admin.storage.byType')} className={styles.panel}>
        {data && <TypeBreakdown types={data.byType} total={data.filesBytes} />}
      </Panel>

      <Panel title={t('admin.storage.largest')} className={styles.panel}>
        {data?.largestFiles.length ? (
          <LargestFiles
            files={data.largestFiles}
            canManage={canManage}
            onDelete={(file, title) => setTarget({ id: file.materialId, title })}
          />
        ) : (
          <p className={styles.empty}>
            {data ? t('admin.storage.noFiles') : t('admin.common.loading')}
          </p>
        )}
      </Panel>

      <Modal
        open={target !== null}
        title={target?.id ? t('admin.storage.purge.title') : t('admin.storage.purge.clearTitle')}
        onClose={closeDialog}
        footer={
          <>
            <Button variant="secondary" onClick={closeDialog}>
              {t('admin.common.cancel')}
            </Button>
            <Button disabled={purge.isPending} onClick={confirmPurge}>
              {t('admin.storage.purge.confirm')}
            </Button>
          </>
        }
      >
        <p>
          {target?.id
            ? t('admin.storage.purge.text', { title: target.title })
            : t('admin.storage.purge.clearText', {
                size: size(data?.deletedMaterialsBytes),
              })}
        </p>
        {purge.isError && (
          <p className={styles.error} role="alert">
            {purge.error.message}
          </p>
        )}
      </Modal>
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

interface LargestFilesProps {
  files: LargeFile[]
  canManage: boolean
  onDelete: (file: LargeFile, title: string) => void
}

function LargestFiles({ files, canManage, onDelete }: LargestFilesProps) {
  const { t } = useTranslation()
  const fromHere = useFromHere()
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
            {canManage && (
              <th className={table.actionsHead}>{t('admin.storage.columns.actions')}</th>
            )}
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
                    <Link
                      to={adminPaths.material(file.materialId)}
                      state={fromHere}
                      className={table.title}
                    >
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
                {canManage && (
                  <td className={table.actions}>
                    {!file.materialDeleted &&
                      canSuperadminEdit({ materialStatus: file.materialStatus }) && (
                        <ButtonLink
                          to={adminPaths.editMaterial(file.materialId)}
                          variant="ghost"
                          size="sm"
                        >
                          {t('admin.materials.edit')}
                        </ButtonLink>
                      )}
                    <Button variant="ghost" size="sm" onClick={() => onDelete(file, title)}>
                      {t('admin.storage.purge.delete')}
                    </Button>
                  </td>
                )}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

interface StatProps {
  label: string
  value?: string | null
  action?: ReactNode
}

function Stat({ label, value, action }: StatProps) {
  return (
    <div className={styles.stat}>
      <p className={styles.statLabel}>{label}</p>
      <p className={styles.statValue}>{value ?? '–'}</p>
      {action && <div className={styles.statAction}>{action}</div>}
    </div>
  )
}

export default function StoragePage() {
  return (
    <RequireAuth permission="STORAGE_VIEW">
      {(user) => <Storage canManage={user.role === 'SUPERADMIN'} />}
    </RequireAuth>
  )
}
