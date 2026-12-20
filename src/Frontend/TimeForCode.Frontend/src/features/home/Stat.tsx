import { Panel } from '@/components/Panel'
import styles from './Stat.module.css'

export const Stat = ({ value, label }: Readonly<{ value: string; label: string }>) => {
  return (
    <Panel>
      <strong className={styles.value}>{value}</strong> {label}
    </Panel>
  )
}
