import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useDeleteTemplate, usePermissionTemplates } from '@/features/permission-templates/queries'
import type { PermissionTemplate } from '@/features/permission-templates/types'
import { Button, ErrorState, Modal, Panel } from '@/shared/ui'
import table from '../adminTable.module.css'
import { PERMISSIONS } from './permissions'
import { TemplateModal } from './TemplateModal'
import styles from './UsersPage.module.css'

type Dialog =
  { type: 'edit'; template?: PermissionTemplate } | { type: 'delete'; template: PermissionTemplate }

export function TemplatesPanel({ onNotice }: { onNotice: (text: string) => void }) {
  const { t } = useTranslation()
  const { data: templates, isPending, isError, refetch } = usePermissionTemplates()
  const remove = useDeleteTemplate()
  const [dialog, setDialog] = useState<Dialog | null>(null)

  const close = () => {
    setDialog(null)
    remove.reset()
  }
  const done = (text: string) => {
    setDialog(null)
    onNotice(text)
  }

  return (
    <Panel
      title={t('admin.templates.title')}
      description={t('admin.templates.lead')}
      actions={
        <Button size="sm" variant="secondary" onClick={() => setDialog({ type: 'edit' })}>
          {t('admin.templates.add')}
        </Button>
      }
      className={styles.templates}
    >
      {isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : isPending ? (
        <p className={styles.muted}>{t('admin.common.loading')}</p>
      ) : templates.length === 0 ? (
        <p className={styles.muted}>{t('admin.templates.empty')}</p>
      ) : (
        <div className={table.wrapper}>
          <table className={table.table}>
            <thead>
              <tr>
                <th>{t('admin.templates.name')}</th>
                <th>{t('admin.users.permissions')}</th>
                <th className={table.actionsHead}>
                  <span className="visually-hidden">{t('admin.users.edit')}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {templates.map((template) => (
                <tr key={template.id}>
                  <td className={table.titleCell}>
                    <strong>{template.name}</strong>
                    {template.description && (
                      <span className={table.sub}>{template.description}</span>
                    )}
                  </td>
                  <td data-label={t('admin.users.permissions')}>
                    <ul className={styles.permissions}>
                      {PERMISSIONS.filter((p) => template.permissions.includes(p)).map((p) => (
                        <li key={p}>{t(`admin.permissions.${p}.title`)}</li>
                      ))}
                    </ul>
                  </td>
                  <td className={table.actions}>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setDialog({ type: 'edit', template })}
                    >
                      {t('admin.users.edit')}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setDialog({ type: 'delete', template })}
                    >
                      {t('admin.templates.delete')}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {dialog?.type === 'edit' && (
        <TemplateModal template={dialog.template} onClose={close} onDone={done} />
      )}

      <Modal
        open={dialog?.type === 'delete'}
        title={t('admin.templates.deleteTitle')}
        description={
          dialog?.type === 'delete'
            ? t('admin.templates.deleteText', { name: dialog.template.name })
            : undefined
        }
        onClose={close}
        footer={
          <>
            <Button variant="secondary" onClick={close}>
              {t('admin.common.cancel')}
            </Button>
            <Button
              disabled={remove.isPending}
              onClick={() =>
                dialog?.type === 'delete' &&
                remove.mutate(dialog.template.id, {
                  onSuccess: () => done(t('admin.templates.deleted')),
                })
              }
            >
              {t('admin.templates.delete')}
            </Button>
          </>
        }
      >
        {remove.isError && <p className={styles.error}>{remove.error.message}</p>}
      </Modal>
    </Panel>
  )
}
