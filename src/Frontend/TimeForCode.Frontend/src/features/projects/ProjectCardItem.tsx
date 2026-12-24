import { ProjectCard } from './ProjectCard'
import type { ProjectSummary } from './projects'
import type { CardHeadingLevel } from './projects.types'

interface ProjectCardItemProps {
  readonly project: ProjectSummary
  readonly headingLevel?: CardHeadingLevel
}

/** A card as an item of a list of projects. */
export const ProjectCardItem = ({ project, headingLevel }: ProjectCardItemProps) => {
  return (
    <li>
      <ProjectCard project={project} headingLevel={headingLevel} />
    </li>
  )
}
