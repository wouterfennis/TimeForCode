import { ProjectCard } from './ProjectCard'
import type { ProjectSummary } from './projects'
import type { CardHeadingLevel, ImageLoading } from './projects.types'

interface ProjectCardItemProps {
  readonly project: ProjectSummary
  readonly headingLevel?: CardHeadingLevel
  readonly imageLoading?: ImageLoading
}

/** A card as an item of a list of projects. */
export const ProjectCardItem = ({ project, headingLevel, imageLoading }: ProjectCardItemProps) => {
  return (
    <li>
      <ProjectCard project={project} headingLevel={headingLevel} imageLoading={imageLoading} />
    </li>
  )
}
