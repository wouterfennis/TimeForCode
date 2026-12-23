import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { messages } from '@/messages/en'
import { Button } from './Button'
import styles from './Toast.module.css'

interface ToastProps {
  readonly open: boolean
  readonly onDismiss: () => void
  readonly children: ReactNode
}

/** A short message in the corner of the screen, read out when it appears, until the user dismisses it. */
export const Toast = ({ open, onDismiss, children }: ToastProps) => {
  // Always on the page: screen readers only announce what changes inside a region they already know.
  return createPortal(
    <output className={styles.region}>
      <span className={styles.toast} data-open={open}>
        <span>{children}</span>
        <Button onClick={onDismiss}>{messages.dismiss}</Button>
      </span>
    </output>,
    document.body,
  )
}
