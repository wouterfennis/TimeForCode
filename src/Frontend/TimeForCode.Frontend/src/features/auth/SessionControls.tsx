import { useEffect, useState } from 'react'
import { useLocation } from '@tanstack/react-router'
import { Button, PrimaryButtonLink } from '@/components/Button'
import { messages } from '@/messages/en'
import { fetchSession, signInUrl, signOut, type SessionResult } from './session'
import styles from './SessionControls.module.css'

/** The session as last read, or still loading. */
type State = SessionResult | { status: 'loading' }

/** Sign-in button for visitors; the user's name and a sign-out button once signed in. */
export function SessionControls() {
  const currentPage = useLocation({ select: (location) => location.href })
  const [state, setState] = useState<State>({ status: 'loading' })
  const [signOutFailed, setSignOutFailed] = useState(false)

  useEffect(() => {
    const abort = new AbortController()
    void fetchSession(abort.signal).then((result) => {
      if (!abort.signal.aborted) setState(result)
    })
    return () => abort.abort()
  }, [])

  async function handleSignOut() {
    try {
      await signOut()
      setSignOutFailed(false)
      setState(await fetchSession())
    } catch {
      setSignOutFailed(true)
    }
  }

  if (state.status === 'loading') {
    return <output>{messages.session.loading}</output>
  }
  if (state.status === 'error') {
    return <p role="alert">{messages.session.error}</p>
  }
  if (state.status === 'signed-out') {
    return <PrimaryButtonLink href={signInUrl(currentPage)}>{messages.session.signIn}</PrimaryButtonLink>
  }
  return (
    <div className={styles.session}>
      <p>{messages.session.signedInAs(state.session.login ?? state.session.userId)}</p>
      {state.session.isNewUser ? <output>{messages.session.welcome}</output> : null}
      <Button onClick={() => void handleSignOut()}>{messages.session.signOut}</Button>
      {signOutFailed ? <p role="alert">{messages.session.signOutFailed}</p> : null}
    </div>
  )
}
