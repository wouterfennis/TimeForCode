import { PageWidth } from '@/components/PageWidth'
import { messages } from '@/messages/en'
import styles from './AppFooter.module.css'

/** Where the source code lives. */
const repositoryUrl = 'https://github.com/wouterfennis/TimeForCode'

/** The page footer, with the link to the source code. */
export const AppFooter = () => {
  return (
    <footer className={styles.footer}>
      <PageWidth className={styles.content}>
        <a href={repositoryUrl}>{messages.footer.sourceCode}</a>
      </PageWidth>
    </footer>
  )
}
