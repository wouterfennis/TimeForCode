import type { ReactNode } from 'react'
import styles from './ProjectList.module.css'

interface ProjectResultsProps {
  readonly isBusy: boolean
  readonly children: ReactNode
}

/**
 * Dims while the next results load and brightens when they are there, so the list never goes empty in between. The
 * first results rise from the same dimmed state.
 */
export const ProjectResults = ({ isBusy, children }: ProjectResultsProps) => {
  return (
    <div aria-busy={isBusy} className={styles.results} data-testid="project-results">
      {children}
    </div>
  )
}
