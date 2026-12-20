import { ProjectCardSkeleton } from './ProjectCardSkeleton'
import styles from './ProjectRow.module.css'

interface ProjectGridSkeletonProps {
  readonly count: number
}

/** A `ProjectGrid` while its projects load: `count` placeholder cards. The page announces the loading itself, once. */
export const ProjectGridSkeleton = ({ count }: ProjectGridSkeletonProps) => {
  return (
    <div className={styles.grid}>
      {Array.from({ length: count }, (_, index) => (
        <ProjectCardSkeleton key={index} />
      ))}
    </div>
  )
}
