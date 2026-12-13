import type { ReactNode } from 'react'
import styles from './Button.module.css'

/** A button for an action on the page. */
export function Button({ onClick, children }: Readonly<{ onClick: () => void; children: ReactNode }>) {
  return (
    <button type="button" className={styles.button} onClick={onClick}>
      {children}
    </button>
  )
}

/** The page's main next step, as a full page load: for addresses the server handles, such as the sign-in. */
export function PrimaryButtonLink({ href, children }: Readonly<{ href: string; children: ReactNode }>) {
  return (
    <a href={href} className={`${styles.button} ${styles.primary}`}>
      {children}
    </a>
  )
}
