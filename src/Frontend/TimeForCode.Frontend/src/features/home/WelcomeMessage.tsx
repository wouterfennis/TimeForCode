import { useEffect, useState } from 'react'
import { Toast } from '@/components/Toast'
import { useSession } from '@/features/auth/sessionContext'
import { messages } from '@/messages/en'

/** Remembers for this browser tab that the welcome was shown: the session calls a user new for several minutes. */
const shownKey = 'welcome-shown'

/** Welcomes a user once, after their first sign-in. */
export function WelcomeMessage() {
  const { state } = useSession()
  const isNewUser = state.status === 'signed-in' && state.session.isNewUser
  const [shownBefore] = useState(() => sessionStorage.getItem(shownKey) !== null)
  const [dismissed, setDismissed] = useState(false)
  const open = isNewUser && !shownBefore && !dismissed

  useEffect(() => {
    if (open) sessionStorage.setItem(shownKey, 'true')
  }, [open])

  function dismiss() {
    setDismissed(true)
    // The button disappears; the heading takes the focus, so keyboard users stay on the page.
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
  }

  return (
    <Toast open={open} onDismiss={dismiss}>
      {messages.home.welcome}
    </Toast>
  )
}
