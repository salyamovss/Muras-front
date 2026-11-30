import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { RequireAuth } from '@/features/auth/components/RequireAuth'
import { hasPermission } from '@/features/auth/permissions'
import type { User } from '@/features/auth/types'
import { useSetEnabled, useUsers } from '@/features/users/queries'
import { cx } from '@/shared/lib/cx'
import { formatDate } from '@/shared/lib/format'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { useUiLanguage } from '@/shared/i18n/useUiLanguage'
import { Button, ErrorState, Icon, Modal, Panel } from '@/shared/ui'
import { AdminPageHeader } from '../AdminPageHeader'
import table from '../adminTable.module.css'
import { PasswordModal } from './PasswordModal'
import { PERMISSIONS } from './permissions'
import { TemplatesPanel } from './TemplatesPanel'
import { UserModal } from './UserModal'
import styles from './UsersPage.module.css'

type Dialog =
  | { type: 'create' }
  | { type: 'edit'; user: User }
  | { type: 'password'; user: User }
  | { type: 'disable'; user: User }

function UsersList({ me }: { me: User }) {
  const { t } = useTranslation()
  const language = useUiLanguage()
  const { data: users, isPending, isError, refetch } = useUsers()
  const setEnabled = useSetEnabled()
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useDocumentTitle(t('admin.users.title'))

  const close = () => {
    setDialog(null)
    setEnabled.reset()
  }

  const done = (text: string) => {
    setDialog(null)
    setNotice(text)
  }

  const toggle = (user: User, enabled: boolean) =>
    setEnabled.mutate({ id: user.id, enabled }, { onSuccess: () => done(t('admin.users.saved')) })

  const displayName = (user: User) => user.fullName || user.username

  return (
    <>
      <AdminPageHeader
        title={t('admin.users.title')}
        lead={t('admin.users.lead')}
        actions={
          <Button
            icon={<Icon name="user" size={18} />}
            onClick={() => setDialog({ type: 'create' })}
          >
            {t('admin.users.add')}
          </Button>
        }
      />

      {notice && (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      )}
      {setEnabled.isError && !dialog && <p className={styles.error}>{setEnabled.error.message}</p>}

      <Panel title={users ? t('admin.users.count', { count: users.length }) : undefined}>
        {isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : isPending ? (
          <p className={styles.muted}>{t('admin.common.loading')}</p>
        ) : users.length === 0 ? (
          <p className={styles.muted}>{t('admin.users.empty')}</p>
        ) : (
          <div className={table.wrapper}>
            <table className={table.table}>
              <thead>
                <tr>
                  <th>{t('admin.users.name')}</th>
                  <th>{t('admin.users.role')}</th>
                  <th>{t('admin.users.permissions')}</th>
                  <th>{t('admin.users.state')}</th>
                  <th className={table.actionsHead}>
                    <span className="visually-hidden">{t('admin.users.edit')}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const isMe = user.id === me.id
                  return (
                    <tr key={user.id} className={cx(!user.enabled && table.dim)}>
                      <td className={table.titleCell}>
                        <strong>{displayName(user)}</strong>
                        {isMe && <span className={styles.you}>{t('admin.users.you')}</span>}
                        <span className={table.sub}>{user.username}</span>
                        {user.email && <span className={table.sub}>{user.email}</span>}
                      </td>
                      <td data-label={t('admin.users.role')}>
                        <span className={table.stack}>
                          {t(`admin.roles.${user.role}`)}
                          <span className={table.sub}>
                            {t('admin.users.createdAt', {
                              date: formatDate(user.createdAt, language),
                            })}
                          </span>
                        </span>
                      </td>
                      <td data-label={t('admin.users.permissions')}>
                        <ul className={styles.permissions}>
                          {PERMISSIONS.filter((p) => hasPermission(user, p)).map((p) => (
                            <li key={p}>{t(`admin.permissions.${p}.title`)}</li>
                          ))}
                        </ul>
                      </td>
                      <td data-label={t('admin.users.state')}>
                        <span
                          className={cx(table.badge, user.enabled ? table.badgeOk : table.badgeOff)}
                        >
                          {user.enabled ? t('admin.users.active') : t('admin.users.disabled')}
                        </span>
                      </td>
                      <td className={table.actions}>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setDialog({ type: 'edit', user })}
                        >
                          {t('admin.users.edit')}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setDialog({ type: 'password', user })}
                        >
                          {t('admin.users.password')}
                        </Button>
                        {!isMe &&
                          (user.enabled ? (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setDialog({ type: 'disable', user })}
                            >
                              {t('admin.users.disable')}
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="ghost"
                              disabled={setEnabled.isPending}
                              onClick={() => toggle(user, true)}
                            >
                              {t('admin.users.enable')}
                            </Button>
                          ))}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {me.role === 'SUPERADMIN' && <TemplatesPanel onNotice={setNotice} />}

      {(dialog?.type === 'create' || dialog?.type === 'edit') && (
        <UserModal
          user={dialog.type === 'edit' ? dialog.user : undefined}
          isSelf={dialog.type === 'edit' && dialog.user.id === me.id}
          managerIsSuperadmin={me.role === 'SUPERADMIN'}
          onClose={close}
          onDone={done}
        />
      )}

      {dialog?.type === 'password' && (
        <PasswordModal
          user={dialog.user}
          name={displayName(dialog.user)}
          onClose={close}
          onDone={done}
        />
      )}

      <Modal
        open={dialog?.type === 'disable'}
        title={t('admin.users.disableTitle')}
        description={
          dialog?.type === 'disable'
            ? t('admin.users.disableText', { name: displayName(dialog.user) })
            : undefined
        }
        onClose={close}
        footer={
          <>
            <Button variant="secondary" onClick={close}>
              {t('admin.common.cancel')}
            </Button>
            <Button
              disabled={setEnabled.isPending}
              onClick={() => dialog?.type === 'disable' && toggle(dialog.user, false)}
            >
              {t('admin.users.disable')}
            </Button>
          </>
        }
      >
        {setEnabled.isError && <p className={styles.error}>{setEnabled.error.message}</p>}
      </Modal>
    </>
  )
}

export default function UsersPage() {
  return <RequireAuth permission="USER_MANAGE">{(user) => <UsersList me={user} />}</RequireAuth>
}
