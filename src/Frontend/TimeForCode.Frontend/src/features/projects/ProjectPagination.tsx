import { messages } from '@/messages/en'
import { pageNumbers } from './pagination'
import { PaginationItem } from './PaginationItem'
import styles from './ProjectPagination.module.css'
import { ProjectsPageLink } from './ProjectsPageLink'

interface ProjectPaginationProps {
  readonly page: number
  readonly pageCount: number
}

/** Nothing when every project fits on one page. */
export const ProjectPagination = ({ page, pageCount }: ProjectPaginationProps) => {
  if (pageCount <= 1) return null

  return (
    <nav aria-label={messages.projects.pages}>
      <ul className={styles.list}>
        {page > 1 && (
          <li>
            <ProjectsPageLink page={page - 1}>{messages.projects.previous}</ProjectsPageLink>
          </li>
        )}
        {pageNumbers(page, pageCount).map((number, index) => (
          <PaginationItem key={number === 'gap' ? `gap-${index}` : number} number={number} current={page} />
        ))}
        {page < pageCount && (
          <li>
            <ProjectsPageLink page={page + 1}>{messages.projects.next}</ProjectsPageLink>
          </li>
        )}
      </ul>
    </nav>
  )
}
