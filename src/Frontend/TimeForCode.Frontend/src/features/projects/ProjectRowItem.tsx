import { ProjectCard } from './ProjectCard'
import type { ProjectSummary } from './projects'

type ProjectRowItemProps = Readonly<{ project: ProjectSummary }>

export const ProjectRowItem = ({ project }: ProjectRowItemProps) => {
  return (
    <li>
      <ProjectCard project={project} />
    </li>
  )
}
