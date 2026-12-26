import { messages } from '@/messages/en'
import { pageNumbers } from './pagination'
import { PaginationItem } from './PaginationItem'
import styles from './ProjectPagination.module.css'
import type { GoToPage } from './projects.types'
import { ProjectsPageLink } from './ProjectsPageLink'

interface ProjectPaginationProps {
  readonly page: number
  readonly pageCount: number
  readonly onGoToPage: GoToPage
}

/** Nothing when every project fits on one page. */
export const ProjectPagination = ({ page, pageCount, onGoToPage }: ProjectPaginationProps) => {
  if (pageCount <= 1) return null

  return (
    <nav aria-label={messages.projects.pages}>
      <ul className={styles.list}>
        {page > 1 && (
          <li>
            <ProjectsPageLink page={page - 1} onGoToPage={onGoToPage}>{messages.projects.previous}</ProjectsPageLink>
          </li>
        )}
        {pageNumbers(page, pageCount).map((number, index) => (
          <PaginationItem key={number === 'gap' ? `gap-${index}` : number} number={number} current={page} onGoToPage={onGoToPage} />
        ))}
        {page < pageCount && (
          <li>
            <ProjectsPageLink page={page + 1} onGoToPage={onGoToPage}>{messages.projects.next}</ProjectsPageLink>
          </li>
        )}
      </ul>
    </nav>
  )
}
