import type { ReactNode } from 'react'
import styles from './Panel.module.css'

interface PanelListProps {
  readonly label: string
  readonly ordered?: boolean
  readonly children: ReactNode
}

/** A list of `Panel`s side by side where they fit; `ordered` when their order has a meaning. */
export const PanelList = ({ label, ordered = false, children }: PanelListProps) => {
  const List = ordered ? 'ol' : 'ul'
  return (
    <List aria-label={label} className={styles.list}>
      {children}
    </List>
  )
}
