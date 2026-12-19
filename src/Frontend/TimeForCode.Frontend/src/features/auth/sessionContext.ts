import { createContext, use } from 'react'
import type { SessionResult } from './session'

/** The session as last read, or still loading. */
export type SessionState = SessionResult | { status: 'loading' }

/** The session, and signing out of it. */
type SessionContextValue = { state: SessionState; signOut: () => void; signOutFailed: boolean }

/** Filled by `SessionProvider`. */
export const SessionContext = createContext<SessionContextValue | undefined>(undefined)

/** The session that the whole app shares. */
export function useSession(): SessionContextValue {
  const value = use(SessionContext)
  if (!value) throw new Error('useSession needs a SessionProvider above it.')
  return value
}
