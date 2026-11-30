import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  defaultPermissions,
  ELEVATED_PERMISSIONS,
  hasPermission,
} from '@/features/auth/permissions'
import type { Permission, Role, User } from '@/features/auth/types'
import { usePermissionTemplates } from '@/features/permission-templates/queries'
import { useCreateUser, useSaveUser } from '@/features/users/queries'
import { Button, Field, Modal, Select, TextInput } from '@/shared/ui'
import { PermissionList } from './PermissionList'
import { generatePassword } from './password'
import styles from './UsersPage.module.css'

const USERNAME = /^[A-Za-z0-9._-]{3,30}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface UserModalProps {
  user?: User
  isSelf: boolean
  managerIsSuperadmin: boolean
  onClose: () => void
  onDone: (notice: string) => void
}

export function UserModal({ user, isSelf, managerIsSuperadmin, onClose, onDone }: UserModalProps) {
  const { t } = useTranslation()
  const templates = usePermissionTemplates()
  const [templateId, setTemplateId] = useState('')
  const create = useCreateUser()
  const save = useSaveUser()
  const mutation = user ? save : create

  const [fullName, setFullName] = useState(user?.fullName ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>(user?.role ?? 'ADMIN')
  const [permissions, setPermissions] = useState<Permission[]>(() =>
    user
      ? defaultPermissions('SUPERADMIN').filter((p) => hasPermission(user, p))
      : defaultPermissions('ADMIN'),
  )
  const [touched, setTouched] = useState(false)

  const errors = {
    fullName: !fullName.trim() ? t('admin.common.required') : undefined,
    email: !EMAIL.test(email.trim()) ? t('admin.users.invalidEmail') : undefined,
    username: !user && !USERNAME.test(username) ? t('admin.users.invalidUsername') : undefined,
    password: !user && password.length < 8 ? t('admin.users.shortPassword') : undefined,
  }
  const valid = Object.values(errors).every((error) => !error)
  const show = (error?: string) => (touched ? error : undefined)

  // Superadmin sections stay as they are when an admin manager edits someone
  const keepElevated = (next: Permission[]) =>
    managerIsSuperadmin
      ? next
      : [
          ...next.filter((p) => !ELEVATED_PERMISSIONS.includes(p)),
          ...permissions.filter((p) => ELEVATED_PERMISSIONS.includes(p)),
        ]

  const changeRole = (next: Role) => {
    setRole(next)
    setTemplateId('')
    setPermissions(keepElevated(defaultPermissions(next)))
  }

  const applyTemplate = (id: string) => {
    setTemplateId(id)
    const template = templates.data?.find((item) => item.id === id)
    if (template) setPermissions(keepElevated(template.permissions))
  }

  const changePermissions = (next: Permission[]) => {
    setTemplateId('')
    setPermissions(next)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTouched(true)
    if (!valid) return

    const profile = { fullName: fullName.trim(), email: email.trim() }
    if (user) {
      save.mutate(
        { user, profile, access: { role, permissions } },
        { onSuccess: () => onDone(t('admin.users.saved')) },
      )
    } else {
      create.mutate(
        { ...profile, username, password, role, permissions },
        { onSuccess: () => onDone(t('admin.users.createdNotice')) },
      )
    }
  }

  const title = user
    ? t('admin.users.editTitle', { name: user.fullName || user.username })
    : t('admin.users.createTitle')

  return (
    <Modal
      open
      title={title}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('admin.common.cancel')}
          </Button>
          <Button type="submit" form="user-form" disabled={mutation.isPending}>
            {user ? t('admin.common.save') : t('admin.users.add')}
          </Button>
        </>
      }
    >
      <form id="user-form" className={styles.form} onSubmit={submit} noValidate>
        <Field label={t('admin.users.fullName')} error={show(errors.fullName)}>
          {(id) => (
            <TextInput
              id={id}
              value={fullName}
              maxLength={100}
              autoComplete="off"
              aria-invalid={Boolean(show(errors.fullName))}
              onChange={(event) => setFullName(event.target.value)}
            />
          )}
        </Field>
        <Field label={t('admin.users.email')} error={show(errors.email)}>
          {(id) => (
            <TextInput
              id={id}
              type="email"
              value={email}
              maxLength={255}
              autoComplete="off"
              aria-invalid={Boolean(show(errors.email))}
              onChange={(event) => setEmail(event.target.value)}
            />
          )}
        </Field>

        {!user && (
          <div className={styles.pair}>
            <Field
              label={t('admin.users.username')}
              hint={t('admin.users.usernameHint')}
              error={show(errors.username)}
            >
              {(id) => (
                <TextInput
                  id={id}
                  value={username}
                  maxLength={30}
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={Boolean(show(errors.username))}
                  onChange={(event) => setUsername(event.target.value.trim())}
                />
              )}
            </Field>
            <Field
              label={t('admin.users.initialPassword')}
              hint={t('admin.users.passwordHint')}
              error={show(errors.password)}
            >
              {(id) => (
                <div className={styles.passwordRow}>
                  <TextInput
                    id={id}
                    value={password}
                    maxLength={72}
                    autoComplete="new-password"
                    spellCheck={false}
                    aria-invalid={Boolean(show(errors.password))}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                  <Button size="sm" variant="ghost" onClick={() => setPassword(generatePassword())}>
                    {t('admin.users.generate')}
                  </Button>
                </div>
              )}
            </Field>
          </div>
        )}

        <Field label={t('admin.users.role')}>
          {(id) => (
            <Select
              id={id}
              value={role}
              disabled={isSelf}
              onChange={(event) => changeRole(event.target.value as Role)}
            >
              <option value="ADMIN">{t('admin.roles.ADMIN')}</option>
              <option value="SUPERADMIN">{t('admin.roles.SUPERADMIN')}</option>
            </Select>
          )}
        </Field>

        {!isSelf && templates.data && templates.data.length > 0 && (
          <Field label={t('admin.templates.apply')} hint={t('admin.templates.applyHint')}>
            {(id) => (
              <Select
                id={id}
                value={templateId}
                onChange={(event) => applyTemplate(event.target.value)}
              >
                <option value="">{t('admin.templates.choose')}</option>
                {templates.data.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        )}

        <PermissionList
          value={permissions}
          disabled={isSelf}
          lockElevated={!managerIsSuperadmin}
          hint={isSelf ? t('admin.users.selfNote') : t('admin.users.permissionsHint')}
          onChange={changePermissions}
        />

        {mutation.isError && <p className={styles.error}>{mutation.error.message}</p>}
      </form>
    </Modal>
  )
}
