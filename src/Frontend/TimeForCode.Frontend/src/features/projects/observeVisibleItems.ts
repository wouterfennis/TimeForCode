/** Share of a card that must be in view to count as visible; below 1, because positions can be fractions of a pixel. */
const visibleShare = 0.9

/** Reports which items of a row are in view, now and after every change; returns how to stop. */
export const observeVisibleItems = (row: HTMLElement, onChange: (visible: ReadonlySet<number>) => void) => {
  const items = [...row.children]
  const visible = new Set<number>()
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, intersectionRatio } of entries) {
        const index = items.indexOf(target)
        if (intersectionRatio >= visibleShare) visible.add(index)
        else visible.delete(index)
      }
      onChange(visible)
    },
    { root: row, threshold: visibleShare },
  )
  items.forEach((item) => observer.observe(item))
  return () => observer.disconnect()
}
