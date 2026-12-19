import { createApiClient } from './apiClient'
import type { paths } from './reporting'

/** The Reporting API. */
export const reportingClient = createApiClient<paths>('reporting')
