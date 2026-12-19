import { Panel } from '@/components/Panel'
import styles from './Stat.module.css'

/** One number that stands out, with what it counts. */
export function Stat({ value, label }: Readonly<{ value: string; label: string }>) {
  return (
    <Panel>
      <strong className={styles.value}>{value}</strong> {label}
    </Panel>
  )
}
