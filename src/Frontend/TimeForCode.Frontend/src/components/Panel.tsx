import type { ReactNode } from 'react'
import styles from './Panel.module.css'

interface PanelProps {
  readonly children: ReactNode
}

export const Panel = ({ children }: PanelProps) => {
  return <li className={styles.panel}>{children}</li>
}
