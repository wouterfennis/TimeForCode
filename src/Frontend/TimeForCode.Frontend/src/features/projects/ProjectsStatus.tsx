import { use } from 'react'
import type { ProjectsResult } from './projects'
import { statusText } from './statusText'

interface ProjectsStatusProps {
  readonly projects: Promise<ProjectsResult>
  readonly isFiltered: boolean
}

/** Only the text: the live region around it stays on the page, so screen readers announce each change of it. */
export const ProjectsStatus = ({ projects, isFiltered }: ProjectsStatusProps) => {
  return statusText(use(projects), isFiltered)
}
