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

/** The project's picture: GitHub's generated image (until #252), else the owner's avatar, else a placeholder. Decorative. */
export const ProjectImage = ({ project, loading }: ProjectImageProps) => {
  const [showAvatar, setShowAvatar] = useState(false)
  const source = showAvatar && project.ownerAvatarUrl ? project.ownerAvatarUrl : projectImageUrl(project)

  return (
    <div className={styles.frame}>
      <Image
        key={source}
        src={source}
        alt=""
        width={1200}
        height={600}
        loading={loading}
        className={showAvatar ? `${styles.image} ${styles.avatar}` : styles.image}
        onError={() => setShowAvatar(true)}
      />
    </div>
  )
}
