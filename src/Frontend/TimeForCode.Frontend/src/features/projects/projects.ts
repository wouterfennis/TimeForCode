import type { components } from '@/api/donation'
import { donationClient } from '@/api/donationClient'
import type { ProjectsSearch } from './projectsSearch'

/** A project as the list shows it, from the Donation API. */
export type ProjectSummary = components['schemas']['ProjectSummaryResponse']

/** One page of projects, or that loading it failed. */
export type ProjectsResult = { status: 'error' } | { status: 'loaded'; projects: ProjectSummary[]; totalCount: number }

/** An empty search text or language asks for every project. */
type FetchProjectsOptions = { signal?: AbortSignal; pageNumber?: number; pageSize?: number; searchText?: string; language?: string }

/** A failure is a result, so the page can show it in place of the list. */
export const fetchProjects = async ({ signal, pageNumber, pageSize, searchText, language }: FetchProjectsOptions): Promise<ProjectsResult> => {
  try {
    const { data } = await donationClient.GET('/api/v1/Project', {
      params: { query: { pageNumber, pageSize, searchText: searchText || undefined, language: language || undefined } },
      signal,
    })
    if (!data?.projects || data.totalCount === undefined) return { status: 'error' }
    return { status: 'loaded', projects: data.projects, totalCount: Number(data.totalCount) }
  } catch {
    return { status: 'error' }
  }
}

/** Starts the request without waiting for it, so the page appears at once and shows its own loading state. */
export const loadProjects = ({ page, pageSize, q, language }: ProjectsSearch, signal: AbortSignal) => ({
  projects: fetchProjects({ signal, pageNumber: page, pageSize, searchText: q, language }),
})
