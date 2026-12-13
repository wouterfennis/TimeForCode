import { messages } from '@/messages/en'
import styles from './SkipLink.module.css'

/** The first focusable element of the page; only visible while it has the focus. */
export function SkipLink({ targetId }: Readonly<{ targetId: string }>) {
  return (
    <a href={`#${targetId}`} className={styles.skipLink}>
      {messages.navigation.skipToContent}
    </a>
  )
}
