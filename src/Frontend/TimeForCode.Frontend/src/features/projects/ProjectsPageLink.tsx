import { Link, useNavigate } from '@tanstack/react-router'
import type { MouseEvent, ReactNode } from 'react'
import { lookOf } from '@/components/buttonLook'
import { focusPageHeading, scrollToTop } from '@/utils/pageTop'

interface ProjectsPageLinkProps {
  readonly page: number
  readonly isCurrent?: boolean
  readonly children: ReactNode
}

/** A click that opens the link elsewhere, such as in a new tab, is left to the browser. */
const opensElsewhere = (event: MouseEvent) => event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey

/**
 * A link to another page of the list that keeps its page size, search text and language. The page first scrolls up to
 * the top, and only then shows the other page, so the cards never change under a moving page. The focus moves to the
 * heading, because the link itself is replaced.
 */
export const ProjectsPageLink = ({ page, isCurrent = false, children }: ProjectsPageLinkProps) => {
  const navigate = useNavigate()

  const goToPage = async (event: MouseEvent) => {
    if (opensElsewhere(event)) return
    event.preventDefault()
    await scrollToTop()
    focusPageHeading()
    await navigate({ to: '/projects', search: (previous) => ({ ...previous, page }), resetScroll: false })
  }

  return (
    <Link
      to="/projects"
      search={(previous) => ({ ...previous, page })}
      onClick={(event) => void goToPage(event)}
      aria-current={isCurrent ? 'page' : undefined}
      className={lookOf(isCurrent ? 'primary' : 'default')}
    >
      {children}
    </Link>
  )
}
