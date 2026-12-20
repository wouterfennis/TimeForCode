import type { ProjectSummary } from './projects'
import { projectsSettings } from './projects.settings'

/** GitHub's generated image of a project, until #252 brings a lasting one. */
export const projectImageUrl = ({ fullName }: ProjectSummary): string => {
  return `${projectsSettings.imageBaseUrl}/${fullName}`
}
