import type { ReactNode } from 'react'
import styles from './Panel.module.css'

/** A list of `Panel`s side by side where they fit; `ordered` when their order has a meaning. */
export const PanelList = ({ label, ordered = false, children }: Readonly<{ label: string; ordered?: boolean; children: ReactNode }>) => {
  const List = ordered ? 'ol' : 'ul'
  return (
    <List aria-label={label} className={styles.list}>
      {children}
    </List>
  )
}
