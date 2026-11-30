import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useLocation } from 'react-router'
import { ApiError } from '@/shared/api/http'
import { ErrorState } from '@/shared/ui'
import { hasPermission } from '../permissions'
import { useCurrentUser, useSignedIn } from '../queries'
import type { Permission, Role, User } from '../types'
import styles from './RequireAuth.module.css'

interface RequireAuthProps {
  roles?: Role[]
  permission?: Permission
  children: (user: User) => ReactNode
}

export function RequireAuth({ roles, permission, children }: RequireAuthProps) {
  const { t } = useTranslation()
  const location = useLocation()
  const signedIn = useSignedIn()
  const { data: user, isPending, isError, error, refetch } = useCurrentUser()

  const toLogin = (
    <Navigate
      to={`/admin/login?next=${encodeURIComponent(location.pathname + location.search)}`}
      replace
    />
  )

  if (!signedIn) return toLogin
  if (isError) {
    if (error instanceof ApiError && error.status === 401) return toLogin
    return <ErrorState onRetry={() => void refetch()} />
  }
  if (isPending) return <div className={styles.loading}>{t('admin.common.loading')}</div>

  const allowed =
    (!roles || roles.includes(user.role)) && (!permission || hasPermission(user, permission))

  if (!allowed) {
    return (
      <div className={styles.forbidden}>
        <h1>{t('admin.forbidden.title')}</h1>
        <p>{t('admin.forbidden.text')}</p>
      </div>
    )
  }

  return children(user)
}
