import type { ReactNode } from 'react'
import styles from './Section.module.css'

/** A part of a page under its own heading, with optional controls at the end of the heading's line. */
export function Section({ title, controls, children }: Readonly<{ title: string; controls?: ReactNode; children: ReactNode }>) {
  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.heading}>{title}</h2>
        {controls}
      </div>
      {children}
    </section>
  )
}
