import { Navigate } from '@tanstack/react-router'
import { use } from 'react'
import { Button } from '@/components/Button'
import { Shimmer } from '@/components/Shimmer'
import { messages } from '@/messages/en'
import styles from './ProjectList.module.css'
import { ProjectCardItem } from './ProjectCardItem'
import { pageCount } from './pagination'
import { ProjectResults } from './ProjectResults'
import { ProjectPagination } from './ProjectPagination'
import { projectsSettings } from './projects.settings'
import type { ProjectsResult } from './projects'
import type { GoToPage, ResultsChange } from './projects.types'

interface ProjectListProps {
  readonly projects: Promise<ProjectsResult>
  /** The next results are loading; these stay, dimmed, until they are there. */
  readonly isBusy: boolean
  readonly change: ResultsChange
  readonly page: number
  readonly pageSize: number
  readonly isFiltered: boolean
  readonly onClearFilters: () => void
  readonly onRetry: () => void
  readonly onGoToPage: GoToPage
}

/** The projects of one page, or why there are none: nothing active yet, nothing that matches, or a failed request. */
export const ProjectList = ({ projects, isBusy, change, page, pageSize, isFiltered, onClearFilters, onRetry, onGoToPage }: ProjectListProps) => {
  const result = use(projects)

  if (result.status === 'error') {
    return (
      <ProjectResults isBusy={isBusy} change={change}>
        <div className={styles.message}>
          <p role="alert">{messages.projects.error}</p>
          <Button onClick={onRetry}>{messages.projects.retry}</Button>
        </div>
      </ProjectResults>
    )
  }
  // A page past the last one, from an old link or after projects were removed: show the last page instead.
  if (result.projects.length === 0 && result.totalCount > 0) {
    const lastPage = pageCount(result.totalCount, pageSize)
    return <Navigate to="/projects" search={(previous) => ({ ...previous, page: lastPage })} replace resetScroll={false} />
  }
  if (result.projects.length === 0) {
    return (
      <ProjectResults isBusy={isBusy} change={change}>
        {isFiltered ? (
          <div className={styles.message}>
            <p>{messages.projects.noMatches}</p>
            <Button onClick={onClearFilters}>{messages.projects.clearFilters}</Button>
          </div>
        ) : (
          <p className={styles.message}>{messages.projects.empty}</p>
        )}
      </ProjectResults>
    )
  }
  return (
    <ProjectResults isBusy={isBusy} change={change}>
      <Shimmer isActive={isBusy} carriesOver={change !== 'arriving'}>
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
      <p className={styles.count}>{messages.projects.showing(result.projects.length, result.totalCount)}</p>
      <ProjectPagination page={page} pageCount={pageCount(result.totalCount, pageSize)} onGoToPage={onGoToPage} />
    </ProjectResults>
  )
}
