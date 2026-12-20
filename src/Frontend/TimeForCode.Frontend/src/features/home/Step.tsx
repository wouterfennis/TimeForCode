import { Panel } from '@/components/Panel'
import styles from './Step.module.css'

/** One step of how the platform works. */
export function Step({ name, text }: Readonly<{ name: string; text: string }>) {
  return (
    <Panel>
      <h3>{name}</h3>
      <p className={styles.text}>{text}</p>
    </Panel>
  )
}
