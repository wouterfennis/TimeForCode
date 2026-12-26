import { messages } from '@/messages/en'
import type { PageNumber } from './projects.types'
import styles from './ProjectPagination.module.css'
import { ProjectsPageLink } from './ProjectsPageLink'

interface PaginationItemProps {
  readonly number: PageNumber
  readonly current: number
}

/** A gap is left out for screen readers: the page numbers around it already say where the visitor is. */
export const PaginationItem = ({ number, current }: PaginationItemProps) => {
  if (number === 'gap') {
    return (
      <li aria-hidden="true" className={styles.gap}>
        …
      </li>
    )
  }
  return (
    <li>
      <ProjectsPageLink page={number} isCurrent={number === current}>
        <span className="visually-hidden">{messages.projects.page}</span> {number}
      </ProjectsPageLink>
    </li>
  )
}
