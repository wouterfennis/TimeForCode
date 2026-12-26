import type { ReactNode } from 'react'
import styles from './ProjectList.module.css'

interface ProjectResultsProps {
  readonly isBusy: boolean
  readonly children: ReactNode
}

/** Marks the results as busy while the next ones load; the cards stay on screen until then, so the list never goes empty. */
export const ProjectResults = ({ isBusy, children }: ProjectResultsProps) => {
  return (
    <div aria-busy={isBusy} className={styles.results} data-testid="project-results">
      {children}
    </div>
  )
}
