import type { ReactNode } from 'react'
import styles from './PageWidth.module.css'

interface PageWidthProps {
  readonly className?: string
  readonly children: ReactNode
}

/** The centred column that header, page and footer share; `className` adds the layout of the place that uses it. */
export const PageWidth = ({ className, children }: PageWidthProps) => {
  return <div className={className ? `${styles.pageWidth} ${className}` : styles.pageWidth}>{children}</div>
}
