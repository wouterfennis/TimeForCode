import type { ReactNode } from 'react'
import styles from './PageWidth.module.css'

/** The centred column that header, page and footer share; `className` adds the layout of the place that uses it. */
export function PageWidth({ className, children }: Readonly<{ className?: string; children: ReactNode }>) {
  return <div className={className ? `${styles.pageWidth} ${className}` : styles.pageWidth}>{children}</div>
}
