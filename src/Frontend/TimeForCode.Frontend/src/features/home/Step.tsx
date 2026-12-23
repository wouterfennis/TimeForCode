import { Panel } from '@/components/Panel'
import styles from './Step.module.css'

interface StepProps {
  readonly name: string
  readonly text: string
}

export const Step = ({ name, text }: StepProps) => {
  return (
    <Panel>
      <h3>{name}</h3>
      <p className={styles.text}>{text}</p>
    </Panel>
  )
}
