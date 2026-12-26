import { Button } from '@/components/Button'
import { messages } from '@/messages/en'
import styles from './ProjectList.module.css'
import { ProjectResults } from './ProjectResults'

interface ProjectListErrorProps {
  readonly isBusy: boolean
  readonly onRetry: () => void
}

export const ProjectListError = ({ isBusy, onRetry }: ProjectListErrorProps) => {
  return (
    <ProjectResults isBusy={isBusy}>
      <div className={styles.message}>
        <p role="alert">{messages.projects.error}</p>
        <Button onClick={onRetry}>{messages.projects.retry}</Button>
      </div>
    </ProjectResults>
  )
}
