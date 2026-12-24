/** Moves the focus to the page's heading without scrolling, so keyboard and screen-reader users continue from the top. */
export const focusPageHeading = () => {
  document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
}

/** Smooth, unless the visitor asked the system for reduced motion. */
export const scrollToTop = () => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
}
