import type { ReactNode } from 'react'
import styles from './Facts.module.css'

interface FactsProps {
  readonly label: string
  readonly children: ReactNode
}

export const Facts = ({ label, children }: FactsProps) => {
  return (
    <ul aria-label={label} className={styles.facts}>
      {children}
    </ul>
  )
}
