import { ProjectCardSkeleton } from '@/features/projects/ProjectCardSkeleton'
import { messages } from '@/messages/en'
import styles from './FeaturedProjects.module.css'
import { featuredCount } from './homeData'

/** The featured projects while they load: the same heading and grid, with placeholder cards. */
export function FeaturedProjectsSkeleton() {
  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>{messages.home.featured}</h2>
      <output className="visually-hidden">{messages.projects.loading}</output>
      <div className={styles.list}>
        {Array.from({ length: featuredCount }, (_, index) => (
          <ProjectCardSkeleton key={index} />
        ))}
      </div>
    </section>
  )
}
