import { useRouterState } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'

/**
 * Tells keyboard and screen-reader users that a new page opened, which a browser only does for full page loads:
 * the focus moves to the page's heading and its title is read out. Opening the app itself is left to the browser.
 */
export const RouteAnnouncer = () => {
  // The location once the new page has loaded, so its heading is there to receive the focus.
  const pathname = useRouterState({ select: (state) => state.resolvedLocation?.pathname })
  const previousPathname = useRef(pathname)
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    if (pathname === undefined || previousPathname.current === pathname) return
    const isFirstPage = previousPathname.current === undefined
    previousPathname.current = pathname
    if (isFirstPage) return
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
    setAnnouncement(document.title)
  }, [pathname])

  return (
    <p aria-live="polite" className="visually-hidden" data-testid="route-announcer">
      {announcement}
    </p>
  )
}
