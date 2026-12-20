import { Image } from '@/components/Image'
import { projectImageUrl } from '@/features/projects/projectImageUrl'
import type { ProjectSummary } from '@/features/projects/projects'
import styles from './Spotlight.module.css'

/** Where an image waits: on the side of its card, so it slides in from the side the visitor moves towards. */
const positionOf = (offset: number): 'before' | 'current' | 'after' => {
  if (offset === 0) return 'current'
  return offset < 0 ? 'before' : 'after'
}

type SpotlightImageProps = Readonly<{ project: ProjectSummary; offset: number }>

/** One image of the spotlight; `offset` is its distance to the project that has the attention. */
export const SpotlightImage = ({ project, offset }: SpotlightImageProps) => {
  return (
    <div className={styles.layer} data-position={positionOf(offset)}>
      <Image src={projectImageUrl(project)} alt="" className={styles.image} />
    </div>
  )
}
