import { Link, type LinkProps } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import styles from './MenuLink.module.css'

/** A link in the main navigation; `aria-current` marks the page the visitor is on. */
export function MenuLink({ to, children }: Readonly<{ to: LinkProps['to']; children: ReactNode }>) {
  return (
    <Link to={to} className={styles.menuLink}>
      {children}
    </Link>
  )
}
