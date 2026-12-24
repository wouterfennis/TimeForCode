import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { lookOf } from '@/components/buttonLook'

interface ProjectsPageLinkProps {
  readonly page: number
  readonly isCurrent?: boolean
  readonly children: ReactNode
}

/** A link to another page of the list that keeps its page size, search text and language. */
export const ProjectsPageLink = ({ page, isCurrent = false, children }: ProjectsPageLinkProps) => {
  return (
    <Link
      to="/projects"
      search={(previous) => ({ ...previous, page })}
      aria-current={isCurrent ? 'page' : undefined}
      className={lookOf(isCurrent ? 'primary' : 'default')}
    >
      {children}
    </Link>
  )
}
