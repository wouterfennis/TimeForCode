import { fetchProjectImpact, type ProjectImpact } from '@/features/projects/projectImpact'
import { fetchProjects, type ProjectSummary } from '@/features/projects/projects'
import { homeSettings } from './home.settings'
import { fetchPlatformTotals } from './platformTotals'
import { popularProjects } from './popularProjects'

export type FeaturedProject = { project: ProjectSummary; impact: Promise<ProjectImpact | undefined> }

let projectsFailed = false

/** Asks the router to load the page again after a failure, instead of keeping an empty page for a visitor who returns. */
export const shouldReloadHome = () => projectsFailed || undefined

/** The newest active projects; none when they cannot be loaded. */
const fetchHomeProjects = async (): Promise<ProjectSummary[]> => {
  const result = await fetchProjects({ pageSize: homeSettings.requestedCount })
  projectsFailed = result.status === 'error'
  return result.status === 'error' ? [] : result.projects
}

/**
 * Starts the requests without waiting for them, so the page appears at once. The router keeps the result for a visitor
 * who returns, so leaving the page does not cancel the requests. No project shows twice. Only the featured projects show
 * their hours: that takes a request per project, and the Reporting API allows few of them per minute.
 */
export const loadHome = () => {
  const projects = fetchHomeProjects()
  const recentEnd = homeSettings.featuredCount + homeSettings.rowCount
  return {
    featured: projects.then((all) => all.slice(0, homeSettings.featuredCount).map((project) => ({ project, impact: fetchProjectImpact(project.id) }))),
    recent: projects.then((all) => all.slice(homeSettings.featuredCount, recentEnd)),
    popular: projects.then((all) => popularProjects(all.slice(recentEnd), homeSettings.rowCount)),
    totals: fetchPlatformTotals(),
  }
}
