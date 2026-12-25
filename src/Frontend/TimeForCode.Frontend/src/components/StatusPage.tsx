import type { ReactNode } from 'react'
import { Page } from './Page'
import styles from './StatusPage.module.css'

interface StatusPageProps {
  /** Decorative; the title says what happened. */
  readonly image: ReactNode
  readonly title: string
  readonly text: string
  /** The buttons and links to continue with. */
  readonly children: ReactNode
}

/** A page that says why there is nothing to show, and how to continue. */
export const StatusPage = ({ image, title, text, children }: StatusPageProps) => {
  return (
    <div className={styles.status}>
      {image}
      <Page title={title}>
        <p className={styles.text}>{text}</p>
        <div className={styles.actions}>{children}</div>
      </Page>
    </div>
  )
}
