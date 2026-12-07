import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { RequireAuth } from '@/features/auth/components/RequireAuth'
import { hasPermission } from '@/features/auth/permissions'
import { useLogout } from '@/features/auth/queries'
import type { User } from '@/features/auth/types'
import { routes } from '@/shared/config/routes'
import { cx } from '@/shared/lib/cx'
import { Icon } from '@/shared/ui'
import { useStorageUsage } from '@/features/storage/queries'
import { useNewSupportCount } from '@/features/support/queries'
import { formatFileSize } from '@/shared/lib/format'
import { AdminLanguageSwitcher } from './AdminLanguageSwitcher'
import { adminNav, adminPaths } from './adminNav'
import { NotificationBell } from './NotificationBell'
import styles from './AdminLayout.module.css'

export function AdminLayout() {
  return <RequireAuth>{(user) => <AdminShell user={user} />}</RequireAuth>
}

function AdminShell({ user }: { user: User }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const logout = useLogout()
  const [menuOpenedAt, setMenuOpenedAt] = useState<string | null>(null)
  const menuOpen = menuOpenedAt === location.pathname

  const items = adminNav[user.role].filter(
    (item) => !item.permission || hasPermission(user, item.permission),
  )
  const name = user.fullName || user.username
  const canCreate = items.some((item) => item.to === adminPaths.newMaterial)
  const { data: newRequests } = useNewSupportCount(user.role === 'SUPERADMIN')

  const handleLogout = async () => {
    await logout()
    navigate(adminPaths.login, { replace: true })
  }

  return (
    <div className={styles.shell}>
      <aside className={cx(styles.sidebar, menuOpen && styles.sidebarOpen)}>
        <Link to={adminPaths.dashboard} className={styles.logo}>
          {t('admin.brand')}
        </Link>
        <nav className={styles.nav} aria-label={t('admin.nav.menu')}>
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cx(
                  styles.navLink,
                  (isActive || item.alsoActive?.includes(location.pathname)) && styles.navActive,
                )
              }
            >
              <span className={styles.navDot} aria-hidden="true" />
              {t(item.label)}
              {item.to === adminPaths.supportRequests && !!newRequests && (
                <span
                  className={styles.navCount}
                  aria-label={t('admin.support.newCount', { count: newRequests })}
                >
                  {newRequests}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className={styles.sidebarFooter}>
          <Link to={adminPaths.profile} className={styles.userName}>
            {name}
          </Link>
          <p className={styles.userRole}>{t(`admin.roles.${user.role}`)}</p>
          <a href={routes.home} target="_blank" rel="noreferrer" className={styles.footerLink}>
            {t('admin.nav.toSite')}
          </a>
          <button type="button" className={styles.footerLink} onClick={() => void handleLogout()}>
            {t('admin.nav.logout')}
          </button>
        </div>
      </aside>

      <div className={styles.body}>
        <header className={styles.topbar}>
          <button
            type="button"
            className={styles.menuButton}
            aria-label={t('admin.nav.menu')}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpenedAt(menuOpen ? null : location.pathname)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </button>
          <p className={styles.panelName}>
            {t('admin.brand')} · {t('admin.panel')}
          </p>
          {canCreate && location.pathname !== adminPaths.newMaterial && (
            <Link
              to={adminPaths.newMaterial}
              className={styles.create}
              aria-label={t('admin.nav.createMaterial')}
            >
              <Icon name="plus" size={20} />
              <span>{t('admin.nav.createMaterial')}</span>
            </Link>
          )}
          <AdminLanguageSwitcher />
          <NotificationBell />
          <Link
            to={adminPaths.profile}
            className={styles.topUser}
            aria-label={t('admin.profile.open')}
            title={t('admin.profile.open')}
          >
            <Icon name="user" size={18} />
            <span className={styles.topUserName}>{name}</span>
          </Link>
        </header>
        <main className={styles.main}>
          <StorageWarning user={user} />
          <Outlet context={user} />
        </main>
      </div>
    </div>
  )
}

function StorageWarning({ user }: { user: User }) {
  const { t } = useTranslation()
  const { data } = useStorageUsage(hasPermission(user, 'STORAGE_VIEW'))
  const disk = data?.disk
  if (!disk?.lowSpace) return null

  return (
    <p className={styles.warning} role="alert">
      {t('admin.storage.dashboardWarning', { free: formatFileSize(disk.freeBytes) ?? '0 B' })}{' '}
      <Link to={adminPaths.storage}>{t('admin.storage.dashboardLink')}</Link>
    </p>
  )
}
