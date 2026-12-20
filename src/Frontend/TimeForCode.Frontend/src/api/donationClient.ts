import { createApiClient } from './apiClient'
import type { paths } from './donation'

export const donationClient = createApiClient<paths>('donation')
