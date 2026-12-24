import { type Ref, useId } from 'react'
import styles from './Field.module.css'

interface SearchFieldProps {
  readonly label: string
  readonly value: string
  readonly onChange: (value: string) => void
  readonly ref?: Ref<HTMLInputElement>
}

/** A search box with its label visible above it. */
export const SearchField = ({ label, value, onChange, ref }: SearchFieldProps) => {
  const id = useId()

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <input ref={ref} id={id} type="search" value={value} className={styles.control} onChange={(event) => onChange(event.target.value)} />
    </div>
  )
}
