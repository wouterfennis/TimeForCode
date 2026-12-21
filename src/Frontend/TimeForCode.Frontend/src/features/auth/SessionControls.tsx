import { useLocation } from '@tanstack/react-router'
import { PrimaryButtonLink } from '@/components/Button'
import { messages } from '@/messages/en'
import { AccountMenu } from './AccountMenu'
import { signInUrl } from './session'
import { useSession } from './sessionContext'

/** Sign-in button for visitors; the account menu (name and sign-out) once signed in. */
export const SessionControls = () => {
  const currentPage = useLocation({ select: (location) => location.href })
  const { state, signOut, signOutFailed } = useSession()

  if (state.status === 'loading') {
    return <output>{messages.session.loading}</output>
  }
  if (state.status === 'error') {
    return <p role="alert">{messages.session.error}</p>
  }
  if (state.status === 'signed-out') {
    return <PrimaryButtonLink href={signInUrl(currentPage)}>{messages.session.signIn}</PrimaryButtonLink>
  }
  return <AccountMenu session={state.session} signOutFailed={signOutFailed} onSignOut={signOut} />
}
