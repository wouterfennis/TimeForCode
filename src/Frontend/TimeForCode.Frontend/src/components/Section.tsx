import type { ReactNode } from 'react'
import styles from './Section.module.css'

/** A part of a page under its own heading. */
export function Section({ title, children }: Readonly<{ title: string; children: ReactNode }>) {
  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>{title}</h2>
      {children}
    </section>
  )
}
