import { use, useRef } from 'react'
import { Section } from '@/components/Section'
import styles from './ProjectRow.module.css'
import { ProjectRowControls } from './ProjectRowControls'
import { ProjectRowItem } from './ProjectRowItem'
import type { ProjectSummary } from './projects'

/** The title of a row and the projects in it, which may still be loading. */
type ProjectRowProps = Readonly<{ title: string; projects: Promise<ProjectSummary[]> }>

/** A shelf of projects under its own heading, on one line that scrolls sideways; nothing at all when there are none. */
export function ProjectRow({ title, projects }: ProjectRowProps) {
  const row = useRef<HTMLUListElement>(null)
  const items = use(projects)
  if (items.length === 0) return null

  return (
    <Section title={title} controls={<ProjectRowControls title={title} row={row} />}>
      <ul ref={row} aria-label={title} className={styles.row}>
        {items.map((project) => (
          <ProjectRowItem key={project.id} project={project} />
        ))}
      </ul>
    </Section>
  )
}
