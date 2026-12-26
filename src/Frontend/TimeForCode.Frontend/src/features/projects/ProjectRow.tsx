import { use, useRef } from 'react'
import { Section } from '@/components/Section'
import styles from './ProjectRow.module.css'
import { ProjectRowControls } from './ProjectRowControls'
import { ProjectCardItem } from './ProjectCardItem'
import type { ProjectSummary } from './projects'

interface ProjectRowProps {
  readonly title: string
  readonly projects: Promise<ProjectSummary[]>
}

/** A shelf of projects under its own heading, on one line that scrolls sideways; nothing at all when there are none. */
export const ProjectRow = ({ title, projects }: ProjectRowProps) => {
  const row = useRef<HTMLUListElement>(null)
  const items = use(projects)
  if (items.length === 0) return null

  return (
    <Section title={title} controls={<ProjectRowControls title={title} row={row} />}>
      <ul ref={row} aria-label={title} className={styles.row}>
        {items.map((project) => (
          <ProjectCardItem key={project.id} project={project} />
        ))}
      </ul>
    </Section>
  )
}
