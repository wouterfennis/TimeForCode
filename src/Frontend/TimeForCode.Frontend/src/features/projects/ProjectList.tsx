import { use } from 'react'
import { messages } from '@/messages/en'
import { ProjectListItem } from './ProjectListItem'
import type { ProjectsResult } from './projects'

export function ProjectList({ projects }: Readonly<{ projects: Promise<ProjectsResult> }>) {
  const result = use(projects)

  if (result.status === 'error') {
    return <p role="alert">{messages.projects.error}</p>
  }
  if (result.projects.length === 0) {
    return <p>{messages.projects.empty}</p>
  }
  const isPartial = result.totalCount > result.projects.length
  return (
    <>
      <ul aria-label={messages.projects.title}>
        {result.projects.map((project) => (
          <ProjectListItem key={project.id} project={project} />
        ))}
      </ul>
      {isPartial ? <p>{messages.projects.partial(result.projects.length, result.totalCount)}</p> : null}
    </>
  )
}
