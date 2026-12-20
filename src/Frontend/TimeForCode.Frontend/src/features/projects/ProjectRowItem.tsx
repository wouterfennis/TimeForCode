import { ProjectCard } from './ProjectCard'
import type { ProjectSummary } from './projects'

/** One project in a `ProjectRow`. */
export function ProjectRowItem({ project }: Readonly<{ project: ProjectSummary }>) {
  return (
    <li>
      <ProjectCard project={project} />
    </li>
  )
}
