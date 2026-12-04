import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useOutletContext } from 'react-router'
import type { User } from '@/features/auth/types'
import { useDictionary, useDictionaryAction } from '@/features/dictionaries/queries'
import type { DictionaryEntry, DictionaryKind } from '@/features/dictionaries/types'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { cx } from '@/shared/lib/cx'
import { pickName } from '@/shared/lib/translations'
import { adminPaths } from '@/layouts/AdminLayout/adminNav'
import { Button, ButtonLink, ErrorState, Modal, Panel, Toggle } from '@/shared/ui'
import table from '../adminTable.module.css'
import { EntryModal } from './EntryModal'
import styles from './DictionariesPage.module.css'

type Dialog = { type: 'create' } | { type: 'edit' | 'delete'; entry: DictionaryEntry }

export function DictionaryTable({ kind }: { kind: DictionaryKind }) {
  const { t } = useTranslation()
  const language = useUiLanguage()
  const { data, isPending, isError, refetch } = useDictionary(kind)
  const action = useDictionaryAction(kind)
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const user = useOutletContext<User>()
  const canDeleteWithMaterials = user.role === 'SUPERADMIN' && kind !== 'languages'
  const deleting = dialog?.type === 'delete' ? dialog.entry : null
  const inUse = Boolean(deleting && deleting.materialsCount > 0)

  const materialsLink = (entry: DictionaryEntry) =>
    `${adminPaths.allMaterials}?${kind === 'countries' ? 'countryId' : 'categoryId'}=${entry.key}`

  const remove = (withMaterials: boolean) =>
    deleting &&
    action.mutate({ type: 'delete', key: deleting.key, withMaterials }, { onSuccess: close })

  const name = (entry: DictionaryEntry) => pickName(entry.names, language, entry.code)
  const otherNames = (entry: DictionaryEntry) =>
    (['ky', 'ru', 'en'] as const)
      .filter((code) => code !== language && entry.names[code])
      .map((code) => entry.names[code])
      .join(', ')

  const close = () => {
    setDialog(null)
    action.reset()
  }

  return (
    <Panel
      title={t(`admin.dictionaries.tabs.${kind}`)}
      actions={
        <Button size="sm" onClick={() => setDialog({ type: 'create' })}>
          {t(`admin.dictionaries.add.${kind}`)}
        </Button>
      }
    >
      {action.isError && !dialog && <p className={styles.error}>{action.error.message}</p>}

      {isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : isPending ? (
        <p className={styles.muted}>{t('admin.common.loading')}</p>
      ) : data.length === 0 ? (
        <p className={styles.muted}>{t('admin.dictionaries.empty')}</p>
      ) : (
        <div className={table.wrapper}>
          <table className={table.table}>
            <thead>
              <tr>
                <th>{t('admin.dictionaries.name')}</th>
                <th>{t(`admin.dictionaries.code.${kind}`)}</th>
                <th>{t('admin.dictionaries.materials')}</th>
                <th>{t('admin.dictionaries.visibleShort')}</th>
                <th className={table.actionsHead}>
                  <span className="visually-hidden">{t('admin.users.edit')}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((entry) => (
                <tr key={entry.key} className={cx(!entry.visible && table.dim)}>
                  <td className={table.titleCell}>
                    <strong>{name(entry)}</strong>
                    {entry.isDefault && (
                      <span className={cx(table.badge, table.badgeAccent, styles.mark)}>
                        {t('admin.dictionaries.default')}
                      </span>
                    )}
                    {entry.locked && (
                      <span className={cx(table.badge, styles.mark)}>
                        {t('admin.dictionaries.main')}
                      </span>
                    )}
                    <span className={table.sub}>{otherNames(entry)}</span>
                  </td>
                  <td className={table.muted} data-label={t(`admin.dictionaries.code.${kind}`)}>
                    <code className={styles.code}>{entry.code}</code>
                  </td>
                  <td
                    className={cx(table.muted, table.number)}
                    data-label={t('admin.dictionaries.materials')}
                  >
                    {entry.materialsCount}
                  </td>
                  <td data-label={t('admin.dictionaries.visibleShort')}>
                    <Toggle
                      hideLabel
                      label={t('admin.dictionaries.visible')}
                      checked={entry.visible}
                      disabled={entry.locked || entry.isDefault || action.isPending}
                      onChange={(event) =>
                        action.mutate({
                          type: 'visibility',
                          key: entry.key,
                          visible: event.target.checked,
                        })
                      }
                    />
                  </td>
                  <td className={table.actions}>
                    {kind === 'countries' && !entry.isDefault && entry.visible && (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={action.isPending}
                        onClick={() => action.mutate({ type: 'default', key: entry.key })}
                      >
                        {t('admin.dictionaries.makeDefault')}
                      </Button>
                    )}
                    {!entry.locked && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setDialog({ type: 'edit', entry })}
                      >
                        {t('admin.users.edit')}
                      </Button>
                    )}
                    {!entry.locked && !entry.isDefault && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDialog({ type: 'delete', entry })}
                      >
                        {t('admin.dictionaries.delete')}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(dialog?.type === 'create' || dialog?.type === 'edit') && (
        <EntryModal
          kind={kind}
          entry={dialog.type === 'edit' ? dialog.entry : undefined}
          busy={action.isPending}
          error={action.isError ? action.error.message : null}
          onClose={close}
          onSubmit={(body) =>
            action.mutate(
              dialog.type === 'edit'
                ? { type: 'update', key: dialog.entry.key, body }
                : { type: 'create', body },
              { onSuccess: close },
            )
          }
        />
      )}

      <Modal
        open={Boolean(deleting)}
        title={
          deleting
            ? t(inUse ? 'admin.dictionaries.inUseTitle' : 'admin.dictionaries.deleteTitle', {
                name: name(deleting),
              })
            : ''
        }
        description={
          inUse
            ? t('admin.dictionaries.inUseText', { count: deleting?.materialsCount })
            : t('admin.dictionaries.deleteText')
        }
        onClose={close}
        footer={
          <>
            <Button variant="secondary" onClick={close}>
              {t('admin.common.cancel')}
            </Button>
            {inUse && kind !== 'languages' && deleting && (
              <ButtonLink variant="secondary" to={materialsLink(deleting)}>
                {t('admin.dictionaries.openMaterials')}
              </ButtonLink>
            )}
            {inUse ? (
              canDeleteWithMaterials && (
                <Button disabled={action.isPending} onClick={() => remove(true)}>
                  {t('admin.dictionaries.deleteWithMaterials')}
                </Button>
              )
            ) : (
              <Button disabled={action.isPending} onClick={() => remove(false)}>
                {t('admin.dictionaries.delete')}
              </Button>
            )}
          </>
        }
      >
        {inUse && canDeleteWithMaterials && (
          <p className={styles.muted}>{t('admin.dictionaries.withMaterialsWarning')}</p>
        )}
        {action.isError && <p className={styles.error}>{action.error.message}</p>}
      </Modal>
    </Panel>
  )
}
