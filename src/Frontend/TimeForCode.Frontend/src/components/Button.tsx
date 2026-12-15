import type { ComponentProps, ReactNode } from 'react'
import styles from './Button.module.css'

/** A button for an action on the page; other button attributes (such as `aria-expanded` or a `ref`) pass through. */
export function Button({ children, ...props }: Readonly<Omit<ComponentProps<'button'>, 'type' | 'className'>>) {
  return (
    <button type="button" className={styles.button} {...props}>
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
