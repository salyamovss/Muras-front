import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useDictionary, useDictionaryAction } from '@/features/dictionaries/queries'
import type { DictionaryEntry, DictionaryKind } from '@/features/dictionaries/types'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { cx } from '@/shared/lib/cx'
import { pickName } from '@/shared/lib/translations'
import { Button, ErrorState, Modal, Panel, Toggle } from '@/shared/ui'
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

  const note =
    kind === 'countries'
      ? t('admin.dictionaries.defaultHint')
      : kind === 'languages'
        ? t('admin.dictionaries.mainHint')
        : undefined

  return (
    <Panel
      title={t(`admin.dictionaries.tabs.${kind}`)}
      description={note}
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
                        disabled={entry.materialsCount > 0}
                        title={entry.materialsCount > 0 ? t('admin.dictionaries.inUse') : undefined}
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
        open={dialog?.type === 'delete'}
        title={
          dialog?.type === 'delete'
            ? t('admin.dictionaries.deleteTitle', { name: name(dialog.entry) })
            : ''
        }
        description={t('admin.dictionaries.deleteText')}
        onClose={close}
        footer={
          <>
            <Button variant="secondary" onClick={close}>
              {t('admin.common.cancel')}
            </Button>
            <Button
              disabled={action.isPending}
              onClick={() =>
                dialog?.type === 'delete' &&
                action.mutate({ type: 'delete', key: dialog.entry.key }, { onSuccess: close })
              }
            >
              {t('admin.dictionaries.delete')}
            </Button>
          </>
        }
      >
        {action.isError && <p className={styles.error}>{action.error.message}</p>}
      </Modal>
    </Panel>
  )
}
