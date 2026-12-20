import { apiSettings } from './api.settings'
import { createApiClient } from './apiClient'
import type { paths } from './donation'

export const donationClient = createApiClient<paths>(apiSettings.routes.donation)
