import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router'
import { adminPaths } from '@/layouts/AdminLayout/adminNav'
import { cx } from '@/shared/lib/cx'
import styles from './MessagesTabs.module.css'

const TABS = [
  { to: adminPaths.supportRequests, label: 'admin.messages.tabs.requests' },
  { to: adminPaths.messages, label: 'admin.messages.tabs.compose' },
]

export function MessagesTabs() {
  const { t } = useTranslation()
  return (
    <nav className={styles.tabs} aria-label={t('admin.nav.messages')}>
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end
          className={({ isActive }) => cx(styles.tab, isActive && styles.active)}
        >
          {t(tab.label)}
        </NavLink>
      ))}
    </nav>
  )
}
