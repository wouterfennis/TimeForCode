import type { ReactNode } from 'react'
import styles from './Shimmer.module.css'

interface ShimmerProps {
  /** Loading: the band shows and moves. Otherwise it stops where it is and fades out, so it is never cut off. */
  readonly isActive: boolean
  /** New items start with their slice of the band, so it fades out over them; off when they fade in on their own. */
  readonly carriesOver?: boolean
  /** A grid or list: the light falls on its items only, not on the gaps between them. */
  readonly children: ReactNode
}

/** One band of light across the items inside, as a single surface, while they load. */
export const Shimmer = ({ isActive, carriesOver = true, children }: ShimmerProps) => {
  return (
    <div className={styles.area} data-shimmer data-active={isActive} data-carry={carriesOver}>
      {children}
    </div>
  )
}
