import { Panel } from '@/components/Panel'
import styles from './Stat.module.css'

type StatProps = Readonly<{ value: string; label: string }>

export const Stat = ({ value, label }: StatProps) => {
  return (
    <Panel>
      <strong className={styles.value}>{value}</strong> {label}
    </Panel>
  )
}
