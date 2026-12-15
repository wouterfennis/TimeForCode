import { Link } from '@tanstack/react-router'
import logo from '@/assets/logo-lockup-dark.svg'
import { MenuLink } from '@/components/MenuLink'
import { PageWidth } from '@/components/PageWidth'
import { SessionControls } from '@/features/auth/SessionControls'
import { messages } from '@/messages/en'
import styles from './AppHeader.module.css'

/** The sticky page header: logo (home link), main navigation and the session controls. */
export function AppHeader() {
  return (
    <header className={styles.header}>
      <PageWidth className={styles.content}>
        <Link to="/">
          <img src={logo} alt={messages.title} width={161} height={28} />
        </Link>
        <nav aria-label={messages.navigation.label} className={styles.nav}>
          <MenuLink to="/projects">{messages.projects.title}</MenuLink>
        </nav>
        <SessionControls />
      </PageWidth>
    </header>
  )
}
