import { useTranslation } from 'react-i18next'
import { ELEVATED_PERMISSIONS } from '@/features/auth/permissions'
import type { Permission } from '@/features/auth/types'
import { Toggle } from '@/shared/ui'
import { BASIC_PERMISSIONS, PERMISSIONS } from './permissions'
import styles from './UsersPage.module.css'

interface PermissionListProps {
  value: Permission[]
  disabled?: boolean
  // An admin who manages users can't touch superadmin sections
  lockElevated?: boolean
  hint?: string
  onChange: (value: Permission[]) => void
}

export function PermissionList({
  value,
  disabled,
  lockElevated,
  hint,
  onChange,
}: PermissionListProps) {
  const { t } = useTranslation()

  const toggle = (permission: Permission, checked: boolean) =>
    onChange(
      checked
        ? PERMISSIONS.filter((p) => p === permission || value.includes(p))
        : value.filter((p) => p !== permission),
    )

  const group = (title: string, permissions: Permission[], locked?: boolean) => (
    <div className={styles.permissionGroup}>
      <p className={styles.groupTitle}>{title}</p>
      {permissions.map((permission) => (
        <Toggle
          key={permission}
          className={styles.permission}
          checked={value.includes(permission)}
          disabled={disabled || locked}
          onChange={(event) => toggle(permission, event.target.checked)}
          label={
            <span>
              <strong>{t(`admin.permissions.${permission}.title`)}</strong>
              <span className={styles.hint}>{t(`admin.permissions.${permission}.text`)}</span>
            </span>
          }
        />
      ))}
    </div>
  )

  return (
    <fieldset className={styles.permissionSet}>
      <legend className={styles.legend}>{t('admin.users.permissions')}</legend>
      {hint && <p className={styles.hint}>{hint}</p>}
      {group(t('admin.permissions.groups.basic'), BASIC_PERMISSIONS)}
      {group(t('admin.permissions.groups.sections'), ELEVATED_PERMISSIONS, lockElevated)}
      {lockElevated && !disabled && (
        <p className={styles.hint}>{t('admin.permissions.elevatedLocked')}</p>
      )}
    </fieldset>
  )
}
