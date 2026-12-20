import type { ProjectSummary } from './projects'

interface ProjectListItemProps {
  readonly project: ProjectSummary
}

/** One project in the list. */
export const ProjectListItem = ({ project }: ProjectListItemProps) => {
  return (
    <li>
      <a href={project.githubUrl}>{project.fullName}</a>
      {Boolean(project.description) && <p>{project.description}</p>}
      {Boolean(project.language) && <p>{project.language}</p>}
    </li>
  )
}
