import type { ReactNode } from 'react'
import styles from './Section.module.css'

export const Section = ({ title, controls, children }: Readonly<{ title: string; controls?: ReactNode; children: ReactNode }>) => {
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
