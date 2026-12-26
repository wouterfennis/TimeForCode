import { Link, type LinkProps } from '@tanstack/react-router'
import type { ComponentProps, ReactNode } from 'react'
import { type ButtonVariant, lookOf } from './buttonLook'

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
    <button type="button" className={lookOf(variant)} {...props}>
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
    <a href={href} className={lookOf('primary')}>
      {children}
    </a>
  )
}

interface PageLinkProps {
  readonly variant?: ButtonVariant
  readonly to: LinkProps['to']
  readonly children: ReactNode
}

/** A link to another page of the app that looks like a button. */
export const PageLink = ({ variant = 'default', to, children }: PageLinkProps) => {
  return (
    <Link to={to} className={lookOf(variant)}>
      {children}
    </Link>
  )
}
