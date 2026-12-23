import { createAuthClient } from 'better-auth/client'

import { env } from '@/config/env'

export const authClient = createAuthClient({
  baseURL: `${env.apiBaseUrl}/auth`,
  fetchOptions: {
    credentials: 'include',
  },
})
