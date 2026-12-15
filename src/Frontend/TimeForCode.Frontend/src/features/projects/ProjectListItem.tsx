import type { ProjectSummary } from './projects'

/** One project in the list. */
export function ProjectListItem({ project }: Readonly<{ project: ProjectSummary }>) {
  return (
    <li>
      <a href={project.githubUrl}>{project.fullName}</a>
      {project.description ? <p>{project.description}</p> : null}
      {project.language ? <p>{project.language}</p> : null}
    </li>
  )
}
