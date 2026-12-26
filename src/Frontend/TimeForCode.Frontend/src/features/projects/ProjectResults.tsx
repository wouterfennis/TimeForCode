import type { ReactNode } from 'react'
import styles from './ProjectList.module.css'

interface ProjectResultsProps {
  readonly isBusy: boolean
  readonly children: ReactNode
}

export const ProjectResults = ({ isBusy, children }: ProjectResultsProps) => {
  return (
    <div aria-busy={isBusy} className={styles.results} data-testid="project-results">
      {children}
    </div>
  )
}
