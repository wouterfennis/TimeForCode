import type { ReactNode } from 'react'
import styles from './ProjectGrid.module.css'

/** Project cards side by side, as many as fit; each is an `li`. */
export function ProjectGrid({ label, children }: Readonly<{ label: string; children: ReactNode }>) {
  return (
    <ul aria-label={label} className={styles.grid}>
      {children}
    </ul>
  )
}
