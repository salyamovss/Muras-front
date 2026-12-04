import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { isSignedIn, useLogin } from '@/features/auth/queries'
import { AdminLanguageSwitcher } from '@/layouts/AdminLayout/AdminLanguageSwitcher'
import { adminPaths } from '@/layouts/AdminLayout/adminNav'
import { ApiError } from '@/shared/api/http'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { Button, Field, TextInput, Medallion } from '@/shared/ui'
import styles from './LoginPage.module.css'

function errorKey(error: unknown) {
  if (!(error instanceof ApiError)) return 'admin.login.failed'
  if (error.code === 'ACCOUNT_LOCKED') return 'admin.login.locked'
  if (error.code === 'ACCOUNT_DISABLED') return 'admin.login.disabled'
  if (error.status === 429) return 'apiErrors.status.429'
  if (error.status === 0) return 'apiErrors.network'
  if (error.status === 401 || error.status === 400) return 'admin.login.invalid'
  return 'admin.login.failed'
}

export default function LoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const login = useLogin()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  useDocumentTitle(t('admin.login.title'))

  const next = searchParams.get('next')
  const target = next?.startsWith('/admin') ? next : adminPaths.dashboard

  if (isSignedIn() && !login.isPending) return <Navigate to={target} replace />

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    login.mutate(
      { username: username.trim(), password },
      { onSuccess: () => navigate(target, { replace: true }) },
    )
  }

  return (
    <div className={styles.page}>
      <Medallion className={styles.medallion} />
      <form className={styles.card} onSubmit={handleSubmit} noValidate>
        <div className={styles.top}>
          <p className={styles.logo}>{t('admin.brand')}</p>
          <AdminLanguageSwitcher />
        </div>
        <h1 className={styles.title}>{t('admin.login.title')}</h1>

        <Field label={t('admin.login.username')}>
          {(id) => (
            <TextInput
              id={id}
              name="username"
              autoComplete="username"
              autoCapitalize="none"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
            />
          )}
        </Field>
        <Field label={t('admin.login.password')}>
          {(id) => (
            <TextInput
              id={id}
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          )}
        </Field>

        {login.isError && (
          <p className={styles.error} role="alert">
            {t(errorKey(login.error))}
          </p>
        )}

        <Button type="submit" disabled={!username || !password || login.isPending}>
          {t('admin.login.submit')}
        </Button>
        <p className={styles.forgot}>{t('admin.login.forgot')}</p>
      </form>
    </div>
  )
}
