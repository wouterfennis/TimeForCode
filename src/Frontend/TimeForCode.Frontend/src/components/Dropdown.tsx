import type { ReactNode } from 'react'
import styles from './Dropdown.module.css'

type DropdownProps = Readonly<{ id: string; open: boolean; className?: string; children: ReactNode }>

/** A card that a button opens below it: hidden while closed, it drops in and fades on opening and back on closing. `className` places it. */
export const Dropdown = ({ id, open, className, children }: DropdownProps) => {
  return (
    <div id={id} className={className ? `${styles.dropdown} ${className}` : styles.dropdown} data-open={open}>
      {children}
    </div>
  )
}
