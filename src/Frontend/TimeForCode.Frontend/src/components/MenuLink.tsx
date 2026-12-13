import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import styles from './MenuLink.module.css'

/** A link in the main navigation; `aria-current` marks the page the visitor is on. */
export function MenuLink({ to, children }: Readonly<{ to: string; children: ReactNode }>) {
  return (
    <NavLink to={to} className={styles.menuLink}>
      {children}
    </NavLink>
  )
}
