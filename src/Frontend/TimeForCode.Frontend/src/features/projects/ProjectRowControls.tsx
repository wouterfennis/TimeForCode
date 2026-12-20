import type { RefObject } from 'react'
import { Button } from '@/components/Button'
import { ChevronLeftIcon } from '@/components/icons/ChevronLeftIcon'
import { ChevronRightIcon } from '@/components/icons/ChevronRightIcon'
import { messages } from '@/messages/en'
import styles from './ProjectRow.module.css'
import { scrollRow } from './scrollRow'
import { useRowEnds } from './useRowEnds'

/** Buttons that scroll a row by the cards in view; hidden while all its cards fit. At an end they keep the focus, so they are not `disabled`. */
export function ProjectRowControls({ title, row }: Readonly<{ title: string; row: RefObject<HTMLElement | null> }>) {
  const { first, last } = useRowEnds(row)
  const scroll = (direction: -1 | 1) => row.current && scrollRow(row.current, direction)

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
