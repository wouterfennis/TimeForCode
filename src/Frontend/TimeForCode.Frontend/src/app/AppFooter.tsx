import { PageWidth } from '@/components/PageWidth'
import { messages } from '@/messages/en'
import styles from './AppFooter.module.css'

const repositoryUrl = 'https://github.com/wouterfennis/TimeForCode'

export function AppFooter() {
  return (
    <footer className={styles.footer}>
      <PageWidth className={styles.content}>
        <a href={repositoryUrl}>{messages.footer.sourceCode}</a>
      </PageWidth>
    </footer>
  )
}
