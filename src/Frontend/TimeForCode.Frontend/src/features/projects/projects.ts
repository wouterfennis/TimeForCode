import type { components } from '@/api/donation'
import { donationClient } from '@/api/donationClient'

/** A project as the list shows it, from the Donation API. */
export type ProjectSummary = components['schemas']['ProjectSummaryResponse']

/** The first page of projects, or that loading it failed. */
export type ProjectsResult = { status: 'error' } | { status: 'loaded'; projects: ProjectSummary[]; totalCount: number }

type FetchProjectsOptions = { signal?: AbortSignal; pageSize?: number }

/** A failure is a result, so the page can show it in place of the list. */
export const fetchProjects = async ({ signal, pageSize }: FetchProjectsOptions): Promise<ProjectsResult> => {
  try {
    const { data } = await donationClient.GET('/api/v1/Project', { params: { query: { pageSize } }, signal })
    if (!data?.projects || data.totalCount === undefined) return { status: 'error' }
    return { status: 'loaded', projects: data.projects, totalCount: Number(data.totalCount) }
  } catch {
    return { status: 'error' }
  }
}

/** Starts the request without waiting for it, so the page appears at once and shows its own loading state. */
export function loadProjects(signal: AbortSignal) {
  return { projects: fetchProjects({ signal }) }
}
