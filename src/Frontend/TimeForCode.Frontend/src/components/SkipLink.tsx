import { messages } from '@/messages/en'
import styles from './SkipLink.module.css'

interface SkipLinkProps {
  readonly targetId: string
}

/** The first focusable element of the page; only visible while it has the focus. */
export const SkipLink = ({ targetId }: SkipLinkProps) => {
  return (
    <a href={`#${targetId}`} className={styles.skipLink}>
      {messages.navigation.skipToContent}
    </a>
  )
}
