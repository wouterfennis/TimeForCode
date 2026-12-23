import { Section } from '@/components/Section'
import { ProjectCardSkeleton } from './ProjectCardSkeleton'
import styles from './ProjectRow.module.css'

/** As many placeholder cards as fit next to each other on the widest page. */
const placeholderCount = 4

interface ProjectRowSkeletonProps {
  readonly title: string
}

/** A `ProjectRow` while its projects load. The page announces the loading itself, once. */
export const ProjectRowSkeleton = ({ title }: ProjectRowSkeletonProps) => {
  return (
    <Section title={title}>
      <div className={styles.row}>
        {Array.from({ length: placeholderCount }, (_, index) => (
          <ProjectCardSkeleton key={index} />
        ))}
      </div>
    </Section>
  )
}
