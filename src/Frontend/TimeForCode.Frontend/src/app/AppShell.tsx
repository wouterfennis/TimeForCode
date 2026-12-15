import { Outlet, ScrollRestoration } from 'react-router'
import { PageWidth } from '@/components/PageWidth'
import { PaperPlanes } from '@/components/PaperPlanes'
import { SkipLink } from '@/components/SkipLink'
import { AppFooter } from './AppFooter'
import { AppHeader } from './AppHeader'
import styles from './AppShell.module.css'
import { RouteAnnouncer } from './RouteAnnouncer'

const mainId = 'main'

/** The frame around every page. Only `main` changes on a navigation. */
export function AppShell() {
  return (
    <div className={styles.shell}>
      <SkipLink targetId={mainId} />
      <PaperPlanes />
      <AppHeader />
      <main id={mainId} tabIndex={-1} className={styles.main}>
        <PageWidth>
          <Outlet />
        </PageWidth>
      </main>
      <AppFooter />
      <RouteAnnouncer />
      <ScrollRestoration />
    </div>
  )
}
