import { useState } from 'react'
import styles from './StatusPicture.module.css'

interface StatusPictureProps {
  /** The same picture at 480, 672 and 960 pixels wide. */
  readonly small: string
  readonly medium: string
  readonly large: string
  /** Shows large when the picture cannot be loaded, for example because a release replaced it. */
  readonly fallback: string
}

/** The picture above the title of a status page. Decorative, so hidden from screen readers. */
export const StatusPicture = ({ small, medium, large, fallback }: StatusPictureProps) => {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <p className={styles.fallback} aria-hidden="true">
        {fallback}
      </p>
    )
  }

  return (
    <img
      className={styles.picture}
      src={small}
      srcSet={`${small} 480w, ${medium} 672w, ${large} 960w`}
      sizes="(width >= 32em) 30rem, calc(100vw - 2rem)"
      width={480}
      height={300}
      fetchPriority="high"
      alt=""
      onError={() => setFailed(true)}
    />
  )
}
