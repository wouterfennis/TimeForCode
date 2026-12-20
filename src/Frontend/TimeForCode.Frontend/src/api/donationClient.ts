import { createApiClient } from './apiClient'
import type { paths } from './donation'

/** The Donation API. */
export const donationClient = createApiClient<paths>('donation')
