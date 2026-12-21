import { Link, type LinkProps } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import styles from './MenuLink.module.css'

interface MenuLinkProps {
  readonly to: LinkProps['to']
  readonly children: ReactNode
}

/** A link in the main navigation; `aria-current` marks the page the visitor is on. */
export const MenuLink = ({ to, children }: MenuLinkProps) => {
  return (
    <Link to={to} className={styles.menuLink}>
      {children}
    </Link>
  )
}
