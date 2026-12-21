import { type ReactNode, useEffect, useMemo, useState } from 'react'
import { fetchSession, signOut } from './session'
import { SessionContext, type SessionState } from './sessionContext'

interface SessionProviderProps {
  readonly children: ReactNode
}

/** Reads the session once and shares it, so the header and the pages always agree on who is signed in. */
export const SessionProvider = ({ children }: SessionProviderProps) => {
  const [state, setState] = useState<SessionState>({ status: 'loading' })
  const [signOutFailed, setSignOutFailed] = useState(false)

  useEffect(() => {
    const abort = new AbortController()
    void fetchSession(abort.signal).then((result) => {
      if (!abort.signal.aborted) setState(result)
    })
    return () => abort.abort()
  }, [])

  const value = useMemo(() => {
    const handleSignOut = async () => {
      try {
        await signOut()
        setSignOutFailed(false)
        setState(await fetchSession())
      } catch {
        setSignOutFailed(true)
      }
    }
    return { state, signOut: () => void handleSignOut(), signOutFailed }
  }, [state, signOutFailed])

  return <SessionContext value={value}>{children}</SessionContext>
}
