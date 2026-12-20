import { fetchProjectImpact, type ProjectImpact } from '@/features/projects/projectImpact'
import { fetchProjects, type ProjectSummary } from '@/features/projects/projects'

/** How many projects the spotlight shows. */
export const featuredCount = 3

/** A project on the home page, with the time it has received still loading. */
export type FeaturedProject = { project: ProjectSummary; impact: Promise<ProjectImpact | undefined> }

/** Whether the projects could not be loaded the last time. */
let projectsFailed = false

/** Asks the router to load the page again after a failure, instead of keeping an empty page for a visitor who returns. */
export const shouldReloadHome = () => projectsFailed || undefined

/** The newest active projects; none when they cannot be loaded. */
async function fetchHomeProjects(): Promise<ProjectSummary[]> {
  const result = await fetchProjects({ pageSize: featuredCount })
  projectsFailed = result.status === 'error'
  return result.status === 'error' ? [] : result.projects
}

/**
 * Starts the requests without waiting for them, so the page appears at once. The router keeps the result for a visitor
 * who returns, so leaving the page does not cancel the requests.
 */
export function loadHome() {
  const projects = fetchHomeProjects()
  return {
    featured: projects.then((all) => all.slice(0, featuredCount).map((project) => ({ project, impact: fetchProjectImpact(project.id) }))),
  }
}
