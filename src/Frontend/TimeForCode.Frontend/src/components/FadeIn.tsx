import type { ReactNode } from 'react'
import styles from './FadeIn.module.css'

interface FadeInProps {
  readonly children: ReactNode
}

/** Fades its content in when it first appears; give it a new `key` to fade in new content. */
export const FadeIn = ({ children }: FadeInProps) => {
  return <div className={styles.fadeIn}>{children}</div>
}
