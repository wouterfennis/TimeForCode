import type { ReactNode } from 'react'
import styles from './Shimmer.module.css'

interface ShimmerProps {
  /** Loading: the band shows and moves. Otherwise it stops where it is and fades out, so it is never cut off. */
  readonly isActive: boolean
  /** A grid or list: the light falls on its items only, not on the gaps between them. */
  readonly children: ReactNode
}

/** One band of light across the items inside, as a single surface, while they load. */
export const Shimmer = ({ isActive, children }: ShimmerProps) => {
  return (
    <div className={styles.area} data-shimmer data-active={isActive}>
      {children}
    </div>
  )
}
