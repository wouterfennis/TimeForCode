import type { ScrollDirection } from './projects.types'

/** Scrolls a row past the cards that are fully in view, at least one, so a card cut off at the edge comes next. */
export const scrollRow = (row: HTMLElement, direction: ScrollDirection) => {
  const [first, second] = row.children
  if (!first || !second) return

  const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left
  row.scrollBy({ left: direction * step * Math.max(1, Math.floor(row.clientWidth / step)) })
}
