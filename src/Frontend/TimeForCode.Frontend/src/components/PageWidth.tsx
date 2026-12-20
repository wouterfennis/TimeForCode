import type { ReactNode } from 'react'
import styles from './PageWidth.module.css'

type PageWidthProps = Readonly<{ className?: string; children: ReactNode }>

/** The centred column that header, page and footer share; `className` adds the layout of the place that uses it. */
export const PageWidth = ({ className, children }: PageWidthProps) => {
  return <div className={className ? `${styles.pageWidth} ${className}` : styles.pageWidth}>{children}</div>
}
