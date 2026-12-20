import type { ReactNode } from 'react'
import styles from './Facts.module.css'

export const Facts = ({ label, children }: Readonly<{ label: string; children: ReactNode }>) => {
  return (
    <ul aria-label={label} className={styles.facts}>
      {children}
    </ul>
  )
}
