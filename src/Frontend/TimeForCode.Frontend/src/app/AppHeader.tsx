import { Link } from '@tanstack/react-router'
import lockup from '@/assets/logo-lockup-dark.svg'
import mark from '@/assets/logo-mark-dark.svg'
import { Button } from '@/components/Button'
import { CloseIcon } from '@/components/icons/CloseIcon'
import { MenuIcon } from '@/components/icons/MenuIcon'
import { MenuLink } from '@/components/MenuLink'
import { PageWidth } from '@/components/PageWidth'
import { SessionControls } from '@/features/auth/SessionControls'
import { messages } from '@/messages/en'
import styles from './AppHeader.module.css'
import { useSiteMenu } from './useSiteMenu'

/** The id that ties the menu button to the menu it opens. */
const menuId = 'site-menu'

/**
 * The sticky page header: the logo (home link), the main navigation and the session controls.
 * On phones the logo shrinks to the mark, and navigation and session controls move into a menu behind a button.
 */
export function AppHeader() {
  const { open, toggle, buttonRef } = useSiteMenu()

  return (
    <header className={styles.header}>
      <PageWidth className={styles.content}>
        <Link to="/" className={styles.logo}>
          <picture>
            <source media="(min-width: 40em)" srcSet={lockup} width={161} height={28} />
            <img src={mark} alt={messages.title} width={28} height={28} />
          </picture>
        </Link>
        <div className={styles.menuButton}>
          <Button variant="quiet" ref={buttonRef} aria-expanded={open} aria-controls={menuId} onClick={toggle}>
            {open ? <CloseIcon /> : <MenuIcon />}
            {messages.navigation.menu}
          </Button>
        </div>
        <div id={menuId} className={styles.menu} data-open={open}>
          <nav aria-label={messages.navigation.label} className={styles.nav}>
            <MenuLink to="/projects">{messages.projects.title}</MenuLink>
          </nav>
          <SessionControls />
        </div>
      </PageWidth>
    </header>
  )
}
