import type { ReactNode } from 'react'
import styles from './Dropdown.module.css'

/** A card that a button opens below it: hidden while closed, it drops in and fades on opening and back on closing. `className` places it. */
export function Dropdown({ id, open, className, children }: Readonly<{ id: string; open: boolean; className?: string; children: ReactNode }>) {
  return (
    <div id={id} className={className ? `${styles.dropdown} ${className}` : styles.dropdown} data-open={open}>
      {children}
    </div>
  )
}
