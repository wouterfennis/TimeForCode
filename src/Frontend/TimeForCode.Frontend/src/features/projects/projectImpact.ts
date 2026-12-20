import { reportingClient } from '@/api/reportingClient'

export type ProjectImpact = { hoursLogged: number; progressPercentage: number }

/** Requests the time a project has received. Undefined without pledged time and on a failure: the card then leaves it out. */
export const fetchProjectImpact = async (id: string): Promise<ProjectImpact | undefined> => {
  try {
    const { data } = await reportingClient.GET('/api/v1/reporting/project/{id}/public-summary', { params: { path: { id } } })
    if (!data || Number(data.hoursReceived) === 0) return undefined
    return { hoursLogged: Number(data.hoursLogged), progressPercentage: Number(data.progressPercentage) }
  } catch {
    return undefined
  }
}
