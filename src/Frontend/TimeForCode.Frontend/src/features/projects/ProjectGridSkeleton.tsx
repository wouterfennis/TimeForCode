import { ProjectCardSkeleton } from './ProjectCardSkeleton'
import styles from './ProjectGrid.module.css'

/** A `ProjectGrid` while its projects load: `count` placeholder cards. The page announces the loading itself, once. */
export function ProjectGridSkeleton({ count }: Readonly<{ count: number }>) {
  return (
    <div className={styles.grid}>
      {Array.from({ length: count }, (_, index) => (
        <ProjectCardSkeleton key={index} />
      ))}
    </div>
  )
}
