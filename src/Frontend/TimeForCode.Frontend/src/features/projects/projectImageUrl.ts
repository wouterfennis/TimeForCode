import type { ProjectSummary } from './projects'

/** GitHub's generated image of a project, until #252 brings a lasting one. */
export const projectImageUrl = ({ fullName }: ProjectSummary): string => {
  return `https://opengraph.githubassets.com/1/${fullName}`
}
