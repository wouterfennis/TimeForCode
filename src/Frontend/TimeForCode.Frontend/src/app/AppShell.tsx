import { Outlet, useRouterState } from '@tanstack/react-router'
import { PageWidth } from '@/components/PageWidth'
import { PaperPlanes } from '@/components/PaperPlanes'
import { SkipLink } from '@/components/SkipLink'
import { SessionProvider } from '@/features/auth/SessionProvider'
import { WelcomeMessage } from '@/features/auth/WelcomeMessage'
import { AppFooter } from './AppFooter'
import { AppHeader } from './AppHeader'
import { PageSpinner } from './PageSpinner'
import styles from './AppShell.module.css'
import { RouteAnnouncer } from './RouteAnnouncer'
import { useSlowLoad } from './useSlowLoad'

/** The id the skip link points at. */
const mainId = 'main'

/** The frame around every page. Only `main` changes on a navigation. */
export const AppShell = () => {
  // The page on screen: changes together with the outlet, so each page gets a new element to fade in.
  // The route too: an unknown address has the pathname of home.
  const page = useRouterState({
    select: ({ matches }) => {
      const match = matches.at(-1)
      return match && match.routeId + match.pathname
    },
  })

  const isLoading = useRouterState({ select: (state) => state.isLoading })
  const isSlow = useSlowLoad(isLoading)
  const isWaiting = isLoading && isSlow

  return (
    <SessionProvider>
      <div className={styles.shell}>
        <SkipLink targetId={mainId} />
        <PaperPlanes />
        <AppHeader />
        <main id={mainId} tabIndex={-1} className={styles.main} data-waiting={isWaiting} data-after-spinner={isSlow} inert={isWaiting}>
          <PageWidth key={page} className={styles.page}>
            <Outlet />
          </PageWidth>
        </main>
        <AppFooter />
        <PageSpinner isShown={isWaiting} />
        <RouteAnnouncer />
        <WelcomeMessage />
      </div>
    </SessionProvider>
  )
}
