import { apiSettings } from './api.settings'
import { createApiClient } from './apiClient'
import type { paths } from './reporting'

export const reportingClient = createApiClient<paths>(apiSettings.routes.reporting)
