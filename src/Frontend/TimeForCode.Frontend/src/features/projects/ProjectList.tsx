import { use } from 'react'
import { Button } from '@/components/Button'
import { Shimmer } from '@/components/Shimmer'
import { messages } from '@/messages/en'
import styles from './ProjectList.module.css'
import { ProjectCardItem } from './ProjectCardItem'
import { pageCount } from './pagination'
import { ProjectResults as Results } from './ProjectResults'
import { ProjectPagination } from './ProjectPagination'
import { projectsSettings } from './projects.settings'
import type { ProjectsResult } from './projects'

interface ProjectListProps {
  readonly projects: Promise<ProjectsResult>
  /** The next results are loading; these stay, dimmed, until they are there. */
  readonly isBusy: boolean
  readonly page: number
  readonly pageSize: number
  readonly isFiltered: boolean
  readonly onClearFilters: () => void
  readonly onRetry: () => void
}

/** The projects of one page, or why there are none: nothing active yet, nothing that matches, or a failed request. */
export const ProjectList = ({ projects, isBusy, page, pageSize, isFiltered, onClearFilters, onRetry }: ProjectListProps) => {
  const result = use(projects)

  if (result.status === 'error') {
    return (
      <Results isBusy={isBusy}>
        <div className={styles.message}>
          <p role="alert">{messages.projects.error}</p>
          <Button onClick={onRetry}>{messages.projects.retry}</Button>
        </div>
      </Results>
    )
  }
  if (result.projects.length === 0) {
    return (
      <Results isBusy={isBusy}>
        {isFiltered ? (
          <div className={styles.message}>
            <output>{messages.projects.noMatches}</output>
            <Button onClick={onClearFilters}>{messages.projects.clearFilters}</Button>
          </div>
        ) : (
          <p className={styles.message}>{messages.projects.empty}</p>
        )}
      </Results>
    )
  }
  return (
    <Results isBusy={isBusy}>
      <Shimmer isActive={isBusy}>
        <ul aria-label={messages.projects.title} className={styles.grid}>
          {result.projects.map((project, index) => (
            <ProjectCardItem
              key={project.id}
              project={project}
              headingLevel={2}
              imageLoading={index < projectsSettings.eagerImageCount ? 'eager' : 'lazy'}
            />
          ))}
        </ul>
      </Shimmer>
      <output className={styles.count}>{messages.projects.showing(result.projects.length, result.totalCount)}</output>
      <ProjectPagination page={page} pageCount={pageCount(result.totalCount, pageSize)} />
    </Results>
  )
}
