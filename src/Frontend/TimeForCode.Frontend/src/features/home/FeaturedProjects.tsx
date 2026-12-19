import { use } from 'react'
import { messages } from '@/messages/en'
import { FeaturedProjectItem } from './FeaturedProjectItem'
import styles from './FeaturedProjects.module.css'
import type { FeaturedProject } from './homeData'

/** The id that names the list after the section's heading. */
const headingId = 'featured-projects'

/** The projects, and what to do when the pointer or the focus reaches one of them. */
type FeaturedProjectsProps = Readonly<{ featured: Promise<FeaturedProject[]>; onAttention: (index: number) => void }>

/** The featured projects as cards; nothing at all when there are none. */
export function FeaturedProjects({ featured, onAttention }: FeaturedProjectsProps) {
  const projects = use(featured)
  if (projects.length === 0) return null

  return (
    <section className={styles.section}>
      <h2 id={headingId} className={styles.heading}>{messages.home.featured}</h2>
      <ul aria-labelledby={headingId} className={styles.list}>
        {projects.map((item, index) => (
          <FeaturedProjectItem key={item.project.id} {...item} onAttention={() => onAttention(index)} />
        ))}
      </ul>
    </section>
  )
}
