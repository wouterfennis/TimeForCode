import { fetchProjectImpact, type ProjectImpact } from '@/features/projects/projectImpact'
import { fetchProjects, type ProjectSummary } from '@/features/projects/projects'
import { fetchPlatformTotals } from './platformTotals'

/** How many projects the home page shows. */
export const featuredCount = 3

/** A project on the home page, with the time it has received still loading. */
export type FeaturedProject = { project: ProjectSummary; impact: Promise<ProjectImpact | undefined> }

/** The first active projects, until there is a way to choose them; none when they cannot be loaded. */
async function fetchFeaturedProjects(): Promise<FeaturedProject[]> {
  const result = await fetchProjects({ pageSize: featuredCount })
  if (result.status === 'error') return []
  return result.projects.map((project) => ({ project, impact: fetchProjectImpact(project.id) }))
}

/**
 * Starts the requests without waiting for them, so the page appears at once. The router keeps the result for a visitor
 * who returns, so leaving the page does not cancel the requests.
 */
export function loadHome() {
  return { featured: fetchFeaturedProjects(), totals: fetchPlatformTotals() }
}
