import { Link } from '@tanstack/react-router'
import type { MouseEvent, ReactNode } from 'react'
import { lookOf } from '@/components/buttonLook'
import type { GoToPage } from './projects.types'

interface ProjectsPageLinkProps {
  readonly page: number
  readonly isCurrent?: boolean
  readonly onGoToPage: GoToPage
  readonly children: ReactNode
}

/** A click that opens the link elsewhere, such as in a new tab, is left to the browser. */
const opensElsewhere = (event: MouseEvent) => event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey

/** A link to another page of the list that keeps its page size, search text and language; the page changes it itself. */
export const ProjectsPageLink = ({ page, isCurrent = false, onGoToPage, children }: ProjectsPageLinkProps) => {
  const goToPage = (event: MouseEvent) => {
    if (opensElsewhere(event)) return
    event.preventDefault()
    void onGoToPage(page)
  }

  return (
    <Link
      to="/projects"
      search={(previous) => ({ ...previous, page })}
      onClick={goToPage}
      aria-current={isCurrent ? 'page' : undefined}
      className={lookOf(isCurrent ? 'primary' : 'default')}
    >
      {children}
    </Link>
  )
}
