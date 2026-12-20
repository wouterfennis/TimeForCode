import type { PropsWithChildren } from 'react'
import styles from './Panel.module.css'

export const Panel = ({ children }: Readonly<PropsWithChildren>) => {
  return <li className={styles.panel}>{children}</li>
}
