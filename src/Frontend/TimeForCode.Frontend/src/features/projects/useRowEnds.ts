import { type RefObject, useEffect, useState } from 'react'

/** Share of a card that must be in view to count as visible; below 1, because positions can be fractions of a pixel. */
const visibleShare = 0.9

/** Whether the first and the last item of a scrolling row are in view. Both until it has been measured. */
export function useRowEnds(row: RefObject<HTMLElement | null>) {
  const [ends, setEnds] = useState({ first: true, last: true })

  useEffect(() => {
    const first = row.current?.firstElementChild
    const last = row.current?.lastElementChild
    if (!first || !last) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, intersectionRatio } of entries) {
          const isVisible = intersectionRatio >= visibleShare
          if (target === first) setEnds((current) => ({ ...current, first: isVisible }))
          if (target === last) setEnds((current) => ({ ...current, last: isVisible }))
        }
      },
      { root: row.current, threshold: visibleShare },
    )
    observer.observe(first)
    observer.observe(last)
    return () => observer.disconnect()
  }, [row])

  return ends
}
