import { ProjectCard } from './ProjectCard'
import type { ProjectSummary } from './projects'

export const ProjectRowItem = ({ project }: Readonly<{ project: ProjectSummary }>) => {
  return (
    <li>
      <ProjectCard project={project} />
    </li>
  )
}
