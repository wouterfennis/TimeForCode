import { Section } from '@/components/Section'
import { ProjectCardSkeleton } from '@/features/projects/ProjectCardSkeleton'
import { messages } from '@/messages/en'
import styles from './FeaturedProjects.module.css'
import { featuredCount } from './homeData'

/** The featured projects while they load: the same heading and grid, with placeholder cards. */
export function FeaturedProjectsSkeleton() {
  return (
    <Section title={messages.home.featured}>
      <output className="visually-hidden">{messages.projects.loading}</output>
      <div className={styles.list}>
        {Array.from({ length: featuredCount }, (_, index) => (
          <ProjectCardSkeleton key={index} />
        ))}
      </div>
    </Section>
  )
}
