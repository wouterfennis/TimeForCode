import type { ReactNode, Ref } from 'react'
import styles from './ProjectRow.module.css'

type ProjectGridProps = Readonly<{ label: string; ref?: Ref<HTMLUListElement>; children: ReactNode }>

/** Three project cards next to each other, always on one line: where they do not fit, the line scrolls sideways. */
export const ProjectGrid = ({ label, ref, children }: ProjectGridProps) => {
  return (
    <ul ref={ref} aria-label={label} className={styles.grid}>
      {children}
    </ul>
  )
}
