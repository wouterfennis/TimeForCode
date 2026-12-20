import { useState } from 'react'
import { Image } from '@/components/Image'
import { projectImageUrl } from './projectImageUrl'
import type { ProjectSummary } from './projects'
import styles from './ProjectImage.module.css'

/** Whether the browser fetches an image at once or only when it comes near the visible part of the page. */
export type ImageLoading = 'eager' | 'lazy'

/** The project's picture: GitHub's generated image (until #252), else the owner's avatar, else a plain tile. Decorative. */
export function ProjectImage({ project, loading }: Readonly<{ project: ProjectSummary; loading: ImageLoading }>) {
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
