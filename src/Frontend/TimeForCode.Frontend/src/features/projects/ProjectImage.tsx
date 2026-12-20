import { useState } from 'react'
import { Image } from '@/components/Image'
import { projectImageUrl } from './projectImageUrl'
import type { ProjectSummary } from './projects'
import type { ImageLoading } from './projects.types'
import styles from './ProjectImage.module.css'

interface ProjectImageProps {
  readonly project: ProjectSummary
  readonly loading: ImageLoading
}

/** The project's picture: GitHub's generated image (until #252), else the owner's avatar, else a plain tile. Decorative. */
export const ProjectImage = ({ project, loading }: ProjectImageProps) => {
  const [failures, setFailures] = useState(0)
  const sources = [projectImageUrl(project), project.ownerAvatarUrl]
  const source = sources[failures]

  return (
    <div className={styles.frame}>
      {Boolean(source) && (
        <Image
          key={source}
          src={source}
          alt=""
          width={1200}
          height={600}
          loading={loading}
          className={failures === 0 ? styles.image : `${styles.image} ${styles.avatar}`}
          onError={() => setFailures(failures + 1)}
        />
      )}
    </div>
  )
}
