import type { ReactNode } from 'react'
import styles from './Section.module.css'

type SectionProps = Readonly<{ title: string; controls?: ReactNode; children: ReactNode }>

export const Section = ({ title, controls, children }: SectionProps) => {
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
