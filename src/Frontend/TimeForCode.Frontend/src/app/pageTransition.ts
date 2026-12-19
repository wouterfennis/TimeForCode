/** The part of a navigation that decides whether the page transition plays. */
type Navigation = { fromLocation?: unknown; pathChanged: boolean }

/** Plays the page transition (`src/styles/transitions.css`) between pages; not when the app opens or the page stays the same. */
export function pageTransition({ fromLocation, pathChanged }: Navigation): string[] | false {
  return fromLocation && pathChanged ? [] : false
}
