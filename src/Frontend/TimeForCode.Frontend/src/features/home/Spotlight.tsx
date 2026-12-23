import { use } from 'react'
import type { FeaturedProject } from './homeData'
import { SpotlightImage } from './SpotlightImage'
import styles from './Spotlight.module.css'

interface SpotlightProps {
  readonly featured: Promise<FeaturedProject[]>
  readonly current: number
}

/** The image of the featured project that has the attention, behind the hero. Decorative. */
export const Spotlight = ({ featured, current }: SpotlightProps) => {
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
