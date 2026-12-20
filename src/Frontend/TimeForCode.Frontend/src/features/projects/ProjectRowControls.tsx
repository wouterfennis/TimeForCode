import { Button } from '@/components/Button'
import { ChevronLeftIcon } from '@/components/icons/ChevronLeftIcon'
import { ChevronRightIcon } from '@/components/icons/ChevronRightIcon'
import { messages } from '@/messages/en'
import styles from './ProjectRow.module.css'
import type { ScrollDirection } from './projects.types'
import { scrollRow } from './scrollRow'
import { type RowRef, useRowEnds } from './useRowEnds'

interface ProjectRowControlsProps {
  readonly title: string
  readonly row: RowRef
}

/** Hidden while all cards fit. At an end the buttons keep the focus, so they are not `disabled`. */
export const ProjectRowControls = ({ title, row }: ProjectRowControlsProps) => {
  const { first, last } = useRowEnds(row)
  const scroll = (direction: ScrollDirection) => row.current && scrollRow(row.current, direction)

  return (
    <div className={styles.controls} data-all-visible={first && last}>
      <Button variant="quiet" aria-label={messages.projects.previousIn(title)} aria-disabled={first} onClick={() => scroll(-1)}>
        <ChevronLeftIcon />
      </Button>
      <Button variant="quiet" aria-label={messages.projects.nextIn(title)} aria-disabled={last} onClick={() => scroll(1)}>
        <ChevronRightIcon />
      </Button>
    </div>
  )
}
