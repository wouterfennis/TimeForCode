import { type RefObject, useEffect, useState } from 'react'
import { observeVisibleItems } from './observeVisibleItems'

export type RowRef = RefObject<HTMLElement | null>

/** Whether the first and the last item of a scrolling row are in view. Both until it has been measured. */
export const useRowEnds = (row: RowRef) => {
  const [ends, setEnds] = useState({ first: true, last: true })

  useEffect(() => {
    if (!row.current) return
    const lastIndex = row.current.children.length - 1
    return observeVisibleItems(row.current, (visible) => setEnds({ first: visible.has(0), last: visible.has(lastIndex) }))
  }, [row])

  return ends
}
