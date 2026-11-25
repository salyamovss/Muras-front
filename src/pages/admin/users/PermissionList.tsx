import { useTranslation } from 'react-i18next'
import type { Permission } from '@/features/auth/types'
import { Toggle } from '@/shared/ui'
import { PERMISSIONS } from './permissions'
import styles from './UsersPage.module.css'

interface PermissionListProps {
  value: Permission[]
  disabled?: boolean
  hint?: string
  onChange: (value: Permission[]) => void
}

export function PermissionList({ value, disabled, hint, onChange }: PermissionListProps) {
  const { t } = useTranslation()

  const toggle = (permission: Permission, checked: boolean) =>
    onChange(
      checked
        ? PERMISSIONS.filter((p) => p === permission || value.includes(p))
        : value.filter((p) => p !== permission),
    )

  return (
    <fieldset className={styles.permissionSet}>
      <legend className={styles.legend}>{t('admin.users.permissions')}</legend>
      {hint && <p className={styles.hint}>{hint}</p>}
      {PERMISSIONS.map((permission) => (
        <Toggle
          key={permission}
          className={styles.permission}
          checked={value.includes(permission)}
          disabled={disabled}
          onChange={(event) => toggle(permission, event.target.checked)}
          label={
            <span>
              <strong>{t(`admin.permissions.${permission}.title`)}</strong>
              <span className={styles.hint}>{t(`admin.permissions.${permission}.text`)}</span>
            </span>
          }
        />
      ))}
    </fieldset>
  )
}
