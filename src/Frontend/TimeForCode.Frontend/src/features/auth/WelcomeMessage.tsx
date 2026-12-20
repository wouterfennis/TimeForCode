import { useEffect, useState } from 'react'
import { Toast } from '@/components/Toast'
import { messages } from '@/messages/en'
import { useSession } from './sessionContext'
import { rememberWelcomeShown, wasWelcomeShown } from './welcomeShown'

/** Welcomes a user once, after their first sign-in, on whichever page they land. */
export const WelcomeMessage = () => {
  const { state } = useSession()
  const isNewUser = state.status === 'signed-in' && state.session.isNewUser
  const [shownBefore] = useState(wasWelcomeShown)
  const [dismissed, setDismissed] = useState(false)
  const open = isNewUser && !shownBefore && !dismissed

  useEffect(() => {
    if (open) rememberWelcomeShown()
  }, [open])

  const dismiss = () => {
    setDismissed(true)
    // The button disappears; the heading takes the focus, so keyboard users stay on the page.
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
  }

  return (
    <Toast open={open} onDismiss={dismiss}>
      {messages.session.welcome}
    </Toast>
  )
}
