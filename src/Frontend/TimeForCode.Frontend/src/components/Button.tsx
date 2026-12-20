import { Link, type LinkProps } from '@tanstack/react-router'
import type { ComponentProps, ReactNode } from 'react'
import styles from './Button.module.css'

/** The looks of a button: `quiet` has no border or fill until hover or focus, for buttons inside a bar such as the header. */
type ButtonVariant = 'default' | 'quiet'

/** A button for an action on the page; other button attributes (such as `aria-expanded` or a `ref`) pass through. */
export function Button({
  variant = 'default',
  children,
  ...props
}: Readonly<Omit<ComponentProps<'button'>, 'type' | 'className'> & { variant?: ButtonVariant }>) {
  return (
    <button type="button" className={variant === 'quiet' ? `${styles.button} ${styles.quiet}` : styles.button} {...props}>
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

/** The page's main next step, to another page of the app. */
export function PrimaryPageLink({ to, children }: Readonly<{ to: LinkProps['to']; children: ReactNode }>) {
  return (
    <Link to={to} className={`${styles.button} ${styles.primary}`}>
      {children}
    </Link>
  )
}
