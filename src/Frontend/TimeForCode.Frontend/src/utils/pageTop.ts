/** Moves the focus to the page's heading without scrolling, so keyboard and screen-reader users continue from the top. */
export const focusPageHeading = () => {
  document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
}

/** In case the browser never reports the end of the scroll (no `scrollend` event, or the scroll was interrupted). */
const longestScrollMs = 1000

/**
 * Scrolls up smoothly, or at once for a visitor who asked the system for reduced motion. Resolves once the page is at
 * the top, so what comes next does not change the page while it moves.
 */
export const scrollToTop = () =>
  new Promise<void>((resolve) => {
    if (window.scrollY === 0) {
      resolve()
      return
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.scrollTo({ top: 0, behavior: 'auto' })
      resolve()
      return
    }
    const done = () => {
      clearTimeout(timer)
      window.removeEventListener('scrollend', done)
      resolve()
    }
    const timer = setTimeout(done, longestScrollMs)
    window.addEventListener('scrollend', done)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  })
