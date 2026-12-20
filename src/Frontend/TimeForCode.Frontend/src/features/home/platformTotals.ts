import { reportingClient } from '@/api/reportingClient'

/** What the platform has achieved so far. */
export type PlatformTotals = { hoursLogged: number; organizations: number }

/** Requests the totals. Undefined without logged hours and on a failure: the page then leaves them out. */
export async function fetchPlatformTotals(): Promise<PlatformTotals | undefined> {
  try {
    const { data } = await reportingClient.GET('/api/v1/reporting/statistics')
    if (!data || Number(data.totalHoursLogged) === 0) return undefined
    return { hoursLogged: Number(data.totalHoursLogged), organizations: Number(data.organizationsSupported) }
  } catch {
    return undefined
  }
}
