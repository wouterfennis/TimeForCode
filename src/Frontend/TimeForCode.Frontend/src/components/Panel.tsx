import type { ReactNode } from 'react'
import styles from './Panel.module.css'

/** One item of a `PanelList`: a box that stands apart from the page. */
export function Panel({ children }: Readonly<{ children: ReactNode }>) {
  return <li className={styles.panel}>{children}</li>
}
