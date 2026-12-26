import { ProjectCard } from './ProjectCard'
import type { ProjectSummary } from './projects'
import type { CardHeadingLevel, ImageLoading } from './projects.types'

interface ProjectCardItemProps {
  readonly project: ProjectSummary
  readonly headingLevel?: CardHeadingLevel
  readonly imageLoading?: ImageLoading
}

export const ProjectCardItem = ({ project, headingLevel, imageLoading }: ProjectCardItemProps) => {
  return (
    <li>
      <ProjectCard project={project} headingLevel={headingLevel} imageLoading={imageLoading} />
    </li>
  )
}
