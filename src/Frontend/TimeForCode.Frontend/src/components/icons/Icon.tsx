import type { ReactNode } from 'react'
import styles from './Icon.module.css'

interface IconProps {
  readonly children: ReactNode
}

/** The frame every icon shares: a 24-unit square drawn in the text colour at the size of the text. Hidden from screen readers; the control it sits in names it. */
export const Icon = ({ children }: IconProps) => {
  return (
    <svg
      className={styles.icon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}
