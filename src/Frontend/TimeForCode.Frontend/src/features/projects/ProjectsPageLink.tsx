import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { lookOf } from '@/components/buttonLook'
import { focusPageHeading, scrollToTop } from '@/utils/pageTop'

interface ProjectsPageLinkProps {
  readonly page: number
  readonly isCurrent?: boolean
  readonly children: ReactNode
}

/**
 * A link to another page of the list that keeps its page size, search text and language. The list scrolls up to the top
 * itself, smoothly, instead of the router's jump, and the focus moves to the heading because the link itself is replaced.
 */
export const ProjectsPageLink = ({ page, isCurrent = false, children }: ProjectsPageLinkProps) => {
  return (
    <Link
      to="/projects"
      search={(previous) => ({ ...previous, page })}
      resetScroll={false}
      onClick={() => {
        scrollToTop()
        focusPageHeading()
      }}
      aria-current={isCurrent ? 'page' : undefined}
      className={lookOf(isCurrent ? 'primary' : 'default')}
    >
      {children}
    </Link>
  )
}
