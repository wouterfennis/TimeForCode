import { fetchProjectImpact, type ProjectImpact } from '@/features/projects/projectImpact'
import { fetchProjects, type ProjectSummary } from '@/features/projects/projects'
import { fetchPlatformTotals } from './platformTotals'
import { popularProjects } from './popularProjects'

/** How many projects the spotlight shows. */
export const featuredCount = 3

/** How many projects a row below the spotlight holds at most. */
const rowCount = 8

/** How many projects the page asks for: enough to choose the popular ones from. */
const requestedCount = 30

/** A project on the home page, with the time it has received still loading. */
export type FeaturedProject = { project: ProjectSummary; impact: Promise<ProjectImpact | undefined> }

/** Whether the projects could not be loaded the last time. */
let projectsFailed = false

/** Asks the router to load the page again after a failure, instead of keeping an empty page for a visitor who returns. */
export const shouldReloadHome = () => projectsFailed || undefined

/** The newest active projects; none when they cannot be loaded. */
async function fetchHomeProjects(): Promise<ProjectSummary[]> {
  const result = await fetchProjects({ pageSize: requestedCount })
  projectsFailed = result.status === 'error'
  return result.status === 'error' ? [] : result.projects
}

/**
 * Starts the requests without waiting for them, so the page appears at once. The router keeps the result for a visitor
 * who returns, so leaving the page does not cancel the requests. No project shows twice. Only the featured projects show
 * their hours: that takes a request per project, and the Reporting API allows few of them per minute.
 */
export function loadHome() {
  const projects = fetchHomeProjects()
  const recentEnd = featuredCount + rowCount
  return {
    featured: projects.then((all) => all.slice(0, featuredCount).map((project) => ({ project, impact: fetchProjectImpact(project.id) }))),
    recent: projects.then((all) => all.slice(featuredCount, recentEnd)),
    popular: projects.then((all) => popularProjects(all.slice(recentEnd), rowCount)),
    totals: fetchPlatformTotals(),
  }
}
