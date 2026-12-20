import { Link } from '@tanstack/react-router'
import lockup from '@/assets/logo-lockup-dark.svg'
import mark from '@/assets/logo-mark-dark.svg'
import { Button } from '@/components/Button'
import { Dropdown } from '@/components/Dropdown'
import { CloseIcon } from '@/components/icons/CloseIcon'
import { MenuIcon } from '@/components/icons/MenuIcon'
import { PageWidth } from '@/components/PageWidth'
import { SessionControls } from '@/features/auth/SessionControls'
import { useDisclosure } from '@/hooks/useDisclosure'
import { messages } from '@/messages/en'
import styles from './AppHeader.module.css'
import { PrimaryLinks } from './PrimaryLinks'

/** The id that ties the menu button to the menu it opens. */
const menuId = 'site-menu'

/**
 * The sticky page header: the logo (home link), the main navigation and the session controls.
 * Below 40em the logo shrinks to the mark; below 32em the navigation moves into a menu behind a button.
 */
export const AppHeader = () => {
  const { open, toggle, buttonRef, rootRef } = useDisclosure()

  return (
    <header className={styles.header}>
      <PageWidth className={styles.content}>
        <Link to="/" className={styles.logo}>
          <picture>
            <source media="(min-width: 40em)" srcSet={lockup} width={161} height={28} />
            <img src={mark} alt={messages.title} width={28} height={28} />
          </picture>
        </Link>
        <nav aria-label={messages.navigation.label} className={styles.nav}>
          <PrimaryLinks />
        </nav>
        <div ref={rootRef} className={styles.menuButton}>
          <Button variant="quiet" ref={buttonRef} aria-expanded={open} aria-controls={menuId} onClick={toggle}>
            {open ? <CloseIcon /> : <MenuIcon />}
            {messages.navigation.menu}
          </Button>
          <Dropdown id={menuId} open={open} className={styles.menu}>
            <nav aria-label={messages.navigation.label} className={styles.menuNav}>
              <PrimaryLinks />
            </nav>
          </Dropdown>
        </div>
        {/* Last, so the account sits at the far right, above its menu. */}
        <SessionControls />
      </PageWidth>
    </header>
  )
}
