import { useRouter } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'

/** Open state of the header menu on phones. It closes after every navigation, and on Escape, which gives the focus back to its button. */
export function useSiteMenu() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => router.subscribe('onResolved', () => setOpen(false)), [router])

  useEffect(() => {
    if (!open) return
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [open])

  return { open, toggle: () => setOpen((wasOpen) => !wasOpen), buttonRef }
}
