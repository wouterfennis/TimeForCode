import { use } from 'react'
import type { FeaturedProject } from './homeData'
import { SpotlightImage } from './SpotlightImage'
import styles from './Spotlight.module.css'

/** The image of the featured project that has the attention, behind the hero. Decorative. */
export const Spotlight = ({ featured, current }: Readonly<{ featured: Promise<FeaturedProject[]>; current: number }>) => {
  const projects = use(featured)
  if (projects.length === 0) return null

  return (
    <div className={styles.spotlight} aria-hidden="true" data-testid="spotlight">
      {projects.map(({ project }, index) => (
        <SpotlightImage key={project.id} project={project} offset={index - current} />
      ))}
    </div>
  )
}
