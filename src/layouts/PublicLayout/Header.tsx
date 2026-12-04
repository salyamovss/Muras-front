import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink, useLocation } from 'react-router'
import { routes } from '@/shared/config/routes'
import { cx } from '@/shared/lib/cx'
import { useFocusTrap } from '@/shared/lib/useFocusTrap'
import { Container, Icon } from '@/shared/ui'
import { HeaderSearch } from './HeaderSearch'
import { LanguageSwitcher } from './LanguageSwitcher'
import { Logo } from './Logo'
import styles from './Header.module.css'

export function Header() {
  const { t } = useTranslation()
  const location = useLocation()
  const headerRef = useRef<HTMLElement>(null)
  // The menu stays open only on the page where it was opened, so navigating closes it
  const [menuOpenedAt, setMenuOpenedAt] = useState<string | null>(null)
  const menuOpen = menuOpenedAt === location.pathname
  const closeMenu = useCallback(() => setMenuOpenedAt(null), [])

  useFocusTrap(headerRef, menuOpen, closeMenu)

  useEffect(() => {
    if (!menuOpen) return
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  const links = [
    { to: routes.catalog, label: t('nav.catalog') },
    { to: routes.authors, label: t('nav.authors') },
    { to: routes.countries, label: t('nav.countries') },
    { to: routes.about, label: t('nav.about') },
  ]

  return (
    <header ref={headerRef} className={cx(styles.header, menuOpen && styles.open)}>
      <a href="#content" className={styles.skip} data-trap-skip>
        {t('nav.skipToContent')}
      </a>
      <Container className={styles.inner}>
        <Logo />

        <nav className={styles.nav} aria-label={t('nav.menu')}>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => cx(styles.link, isActive && styles.active)}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.tools}>
          {!menuOpen && <HeaderSearch />}
          <div className={styles.desktopOnly}>
            <LanguageSwitcher />
          </div>
          <button
            type="button"
            className={styles.menuButton}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpenedAt(menuOpen ? null : location.pathname)}
          >
            <span className={styles.menuLabel}>{menuOpen ? t('nav.close') : t('nav.menu')}</span>
            <Icon name={menuOpen ? 'close' : 'menu'} size={22} />
          </button>
        </div>
      </Container>

      <div id="mobile-menu" className={styles.drawer} hidden={!menuOpen}>
        <Container className={styles.drawerInner}>
          <nav aria-label={t('nav.menu')}>
            <ul className={styles.drawerNav}>
              {[{ to: routes.home, label: t('nav.home') }, ...links].map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    end={link.to === routes.home}
                    className={styles.drawerLink}
                    onClick={closeMenu}
                  >
                    {link.label}
                    <Icon name="chevronRight" size={18} />
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className={styles.drawerFooter}>
            <p className="label">{t('nav.language')}</p>
            <LanguageSwitcher full />
          </div>
        </Container>
      </div>
    </header>
  )
}
