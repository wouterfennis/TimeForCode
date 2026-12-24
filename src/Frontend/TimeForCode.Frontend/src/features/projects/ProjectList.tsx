import { use } from 'react'
import { Button } from '@/components/Button'
import { FadeIn } from '@/components/FadeIn'
import { messages } from '@/messages/en'
import styles from './ProjectList.module.css'
import { ProjectCardItem } from './ProjectCardItem'
import { pageCount } from './pagination'
import { ProjectPagination } from './ProjectPagination'
import type { ProjectsResult } from './projects'

interface ProjectListProps {
  readonly projects: Promise<ProjectsResult>
  readonly page: number
  readonly pageSize: number
  readonly isFiltered: boolean
  readonly onClearFilters: () => void
  readonly onRetry: () => void
}

/** The projects of one page, or why there are none: nothing active yet, nothing that matches, or a failed request. */
export const ProjectList = ({ projects, page, pageSize, isFiltered, onClearFilters, onRetry }: ProjectListProps) => {
  const result = use(projects)

  if (result.status === 'error') {
    return (
      <FadeIn>
        <div className={styles.message}>
          <p role="alert">{messages.projects.error}</p>
          <Button onClick={onRetry}>{messages.projects.retry}</Button>
        </div>
      </FadeIn>
    )
  }
  if (result.projects.length === 0) {
    return (
      <FadeIn>
        {isFiltered ? (
          <div className={styles.message}>
            <output>{messages.projects.noMatches}</output>
            <Button onClick={onClearFilters}>{messages.projects.clearFilters}</Button>
          </div>
        ) : (
          <p className={styles.message}>{messages.projects.empty}</p>
        )}
      </FadeIn>
    )
  }
  return (
    <FadeIn>
      <ul aria-label={messages.projects.title} className={styles.grid}>
        {result.projects.map((project) => (
          <ProjectCardItem key={project.id} project={project} headingLevel={2} />
        ))}
      </ul>
      <output className={styles.count}>{messages.projects.showing(result.projects.length, result.totalCount)}</output>
      <ProjectPagination page={page} pageCount={pageCount(result.totalCount, pageSize)} />
    </FadeIn>
  )
}
