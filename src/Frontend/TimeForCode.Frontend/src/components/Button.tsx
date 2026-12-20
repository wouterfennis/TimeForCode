import { Link, type LinkProps } from '@tanstack/react-router'
import type { ComponentProps, ReactNode } from 'react'
import styles from './Button.module.css'

/** The looks of a button: `quiet` has no border or fill until hover or focus, for buttons inside a bar such as the header. */
type ButtonVariant = 'default' | 'quiet'

interface ButtonProps extends Omit<ComponentProps<'button'>, 'type' | 'className'> {
  readonly variant?: ButtonVariant
}

/** A button for an action on the page; other button attributes (such as `aria-expanded` or a `ref`) pass through. */
export const Button = ({
  variant = 'default',
  children,
  ...props
}: ButtonProps) => {
  return (
    <button type="button" className={variant === 'quiet' ? `${styles.button} ${styles.quiet}` : styles.button} {...props}>
      {children}
    </button>
  )
}

interface PrimaryButtonLinkProps {
  readonly href: string
  readonly children: ReactNode
}

/** The page's main next step, as a full page load: for addresses the server handles, such as the sign-in. */
export const PrimaryButtonLink = ({ href, children }: PrimaryButtonLinkProps) => {
  return (
    <a href={href} className={`${styles.button} ${styles.primary}`}>
      {children}
    </a>
  )
}

interface PrimaryPageLinkProps {
  readonly to: LinkProps['to']
  readonly children: ReactNode
}

export const PrimaryPageLink = ({ to, children }: PrimaryPageLinkProps) => {
  return (
    <Link to={to} className={`${styles.button} ${styles.primary}`}>
      {children}
    </Link>
  )
}
