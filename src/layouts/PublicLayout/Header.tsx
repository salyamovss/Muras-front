import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, useLocation } from 'react-router'
import { routes } from '@/shared/config/routes'
import { cx } from '@/shared/lib/cx'
import { Container, Icon } from '@/shared/ui'
import { LanguageSwitcher } from './LanguageSwitcher'
import { Logo } from './Logo'
import styles from './Header.module.css'

export function Header() {
  const { t } = useTranslation()
  const location = useLocation()
  // The menu stays open only on the page where it was opened, so navigating closes it
  const [menuOpenedAt, setMenuOpenedAt] = useState<string | null>(null)
  const menuOpen = menuOpenedAt === location.pathname
  const setMenuOpen = (open: boolean) => setMenuOpenedAt(open ? location.pathname : null)

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpenedAt(null)
    }
    document.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  const links = [
    { to: routes.catalog, label: t('nav.catalog') },
    { to: routes.country(), label: t('nav.countries'), match: '/countries' },
    { to: routes.about, label: t('nav.about') },
  ]

  return (
    <header className={styles.header}>
      <a href="#content" className={styles.skip}>
        {t('nav.skipToContent')}
      </a>
      <Container className={styles.inner}>
        <Logo />

        <nav className={styles.nav} aria-label={t('nav.menu')}>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cx(
                  styles.link,
                  (isActive || (link.match && location.pathname.startsWith(link.match))) &&
                    styles.active,
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.tools}>
          <Link to={routes.catalog} className={styles.iconButton} aria-label={t('nav.search')}>
            <Icon name="search" />
          </Link>
          <div className={styles.desktopOnly}>
            <LanguageSwitcher />
          </div>
          <button
            type="button"
            className={cx(styles.iconButton, styles.menuButton)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? t('nav.close') : t('nav.menu')}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} size={22} />
          </button>
        </div>
      </Container>

      <div id="mobile-menu" className={styles.drawer} hidden={!menuOpen}>
        <Container>
          <nav className={styles.drawerNav} aria-label={t('nav.menu')}>
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={styles.drawerLink}
                onClick={() => setMenuOpenedAt(null)}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <LanguageSwitcher full />
        </Container>
      </div>
    </header>
  )
}
