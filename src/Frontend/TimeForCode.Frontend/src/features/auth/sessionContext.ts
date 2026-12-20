import { createContext, use } from 'react'
import type { SessionResult } from './session'

export type SessionState = SessionResult | { status: 'loading' }

type SessionContextValue = { state: SessionState; signOut: () => void; signOutFailed: boolean }

export const SessionContext = createContext<SessionContextValue | undefined>(undefined)

export const useSession = (): SessionContextValue => {
  const value = use(SessionContext)
  if (!value) throw new Error('useSession needs a SessionProvider above it.')
  return value
}
