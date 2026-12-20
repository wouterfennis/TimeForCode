import type { ReactNode } from 'react'
import styles from './Panel.module.css'

export const Panel = ({ children }: Readonly<{ children: ReactNode }>) => {
  return <li className={styles.panel}>{children}</li>
}
