import { messages } from '@/messages/en'
import type { ProjectsResult } from './projects'

/**
 * What the list's live region says once the projects are there. Nothing for a failure, which its alert already says,
 * nor for an empty page within a count: past the last page it goes to the last one at once, otherwise it shows the alert.
 */
export const statusText = (result: ProjectsResult, isFiltered: boolean) => {
  if (result.status === 'error') return ''
  if (result.projects.length > 0) return messages.projects.showing(result.projects.length, result.totalCount)
  if (result.totalCount > 0) return ''
  return isFiltered ? messages.projects.noMatches : messages.projects.empty
}
