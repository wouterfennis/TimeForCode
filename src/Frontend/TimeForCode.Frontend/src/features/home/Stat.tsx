import { Panel } from '@/components/Panel'
import styles from './Stat.module.css'

interface StatProps {
  readonly value: string
  readonly label: string
}

export const Stat = ({ value, label }: StatProps) => {
  return (
    <Panel>
      <strong className={styles.value}>{value}</strong> {label}
    </Panel>
  )
}
