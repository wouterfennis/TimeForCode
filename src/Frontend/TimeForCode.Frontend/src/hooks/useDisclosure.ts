import { useRouter } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'

/**
 * Open state of a menu that a button opens (the disclosure pattern). It closes after every navigation, on a click
 * outside `rootRef` (the element around the button and its menu), and on Escape, which gives the focus back to the button.
 */
export function useDisclosure() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => router.subscribe('onResolved', () => setOpen(false)), [router])

  useEffect(() => {
    if (!open) return
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    function closeOnClickOutside(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', closeOnEscape)
    document.addEventListener('pointerdown', closeOnClickOutside)
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.removeEventListener('pointerdown', closeOnClickOutside)
    }
  }, [open])

  return { open, toggle: () => setOpen((wasOpen) => !wasOpen), buttonRef, rootRef }
}
