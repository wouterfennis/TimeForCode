import { lookOf } from '@/components/buttonLook'
import { FadeIn } from '@/components/FadeIn'
import { Shimmer } from '@/components/Shimmer'
import { messages } from '@/messages/en'
import { ProjectCardSkeleton } from './ProjectCardSkeleton'
import styles from './ProjectList.module.css'
import paginationStyles from './ProjectPagination.module.css'

interface ProjectListSkeletonProps {
  readonly count: number
}

/**
 * As many placeholders as the page will show, in the same grid, so the cards take their place without moving; with
 * invisible room for the count and the page links, so the page keeps its height.
 */
export const ProjectListSkeleton = ({ count }: ProjectListSkeletonProps) => {
  return (
    <FadeIn>
      <output className="visually-hidden">{messages.projects.loading}</output>
      <Shimmer isActive>
        <div className={styles.grid}>
          {Array.from({ length: count }, (_, index) => (
            <ProjectCardSkeleton key={index} />
          ))}
        </div>
      </Shimmer>
      <div className={styles.reserved} aria-hidden="true">
        <span className={styles.count}>{messages.projects.showing(count, count)}</span>
        <div className={paginationStyles.list}>
          <span className={lookOf('default')}>1</span>
        </div>
      </div>
    </FadeIn>
  )
}
