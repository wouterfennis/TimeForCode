import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'

/**
 * Tells keyboard and screen-reader users that a new page opened, which a browser only does for full page loads:
 * the focus moves to the page's heading and its title is read out. Opening the app itself is left to the browser.
 */
export function RouteAnnouncer() {
  const { pathname } = useLocation()
  const previousPathname = useRef(pathname)
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    if (previousPathname.current === pathname) return
    previousPathname.current = pathname
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
    setAnnouncement(document.title)
  }, [pathname])

  return (
    <p aria-live="polite" className="visually-hidden" data-testid="route-announcer">
      {announcement}
    </p>
  )
}
