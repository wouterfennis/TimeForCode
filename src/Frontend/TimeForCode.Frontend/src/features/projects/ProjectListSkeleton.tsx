import { FadeIn } from '@/components/FadeIn'
import { messages } from '@/messages/en'
import { ProjectCardSkeleton } from './ProjectCardSkeleton'
import styles from './ProjectList.module.css'

interface ProjectListSkeletonProps {
  readonly count: number
}

/** As many placeholders as the page will show, in the same grid, so the cards take their place without moving. */
export const ProjectListSkeleton = ({ count }: ProjectListSkeletonProps) => {
  return (
    <FadeIn>
      <output className="visually-hidden">{messages.projects.loading}</output>
      <div className={styles.grid}>
        {Array.from({ length: count }, (_, index) => (
          <ProjectCardSkeleton key={index} />
        ))}
      </div>
    </FadeIn>
  )
}
