import { ProjectCard } from './ProjectCard'
import type { ProjectSummary } from './projects'

interface ProjectRowItemProps {
  readonly project: ProjectSummary
}

export const ProjectRowItem = ({ project }: ProjectRowItemProps) => {
  return (
    <li>
      <ProjectCard project={project} />
    </li>
  )
}
