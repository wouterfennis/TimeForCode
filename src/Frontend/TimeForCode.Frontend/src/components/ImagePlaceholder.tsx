import type { PlaceholderLook } from './image.types'
import styles from './ImagePlaceholder.module.css'

interface ImagePlaceholderProps {
  /** The text alternative of the image; empty when it was decorative. */
  readonly alt: string
  readonly className: string
  readonly look: PlaceholderLook
}

/** Takes the place of an image that cannot be loaded: soft hills and a sun, in the language colour on a project card. */
export const ImagePlaceholder = ({ alt, className, look }: ImagePlaceholderProps) => {
  const label = alt === '' ? {} : { role: 'img', 'aria-label': alt }

  return (
    <div {...label} data-placeholder className={`${styles.placeholder} ${className}`}>
      {look === 'picture' && (
        <svg className={styles.landscape} viewBox="0 0 48 32" aria-hidden="true" focusable="false">
          <circle className={styles.sun} cx="35" cy="8" r="5" />
          <path className={styles.farHill} d="M16.2 32 29.6 14.6a3 3 0 0 1 4.8 0L48 32Z" />
          <path className={styles.nearHill} d="M0 32 15.6 9.4a3 3 0 0 1 4.8 0L36 32Z" />
        </svg>
      )}
    </div>
  )
}
