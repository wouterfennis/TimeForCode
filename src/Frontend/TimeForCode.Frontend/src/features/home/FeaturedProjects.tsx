import { use, useEffect, useRef } from 'react'
import { Section } from '@/components/Section'
import { observeVisibleItems } from '@/features/projects/observeVisibleItems'
import { ProjectGrid } from '@/features/projects/ProjectGrid'
import { ProjectRowControls } from '@/features/projects/ProjectRowControls'
import { messages } from '@/messages/en'
import { FeaturedProjectItem } from './FeaturedProjectItem'
import type { FeaturedProject } from './homeData'

/** The projects, and what to do when one of them gets the attention. */
type FeaturedProjectsProps = Readonly<{ featured: Promise<FeaturedProject[]>; onAttention: (index: number) => void }>

/** The featured projects as cards; nothing at all when there are none. A card gets the attention from the pointer, the focus, or by being the only one in view. */
export function FeaturedProjects({ featured, onAttention }: FeaturedProjectsProps) {
  const projects = use(featured)
  const list = useRef<HTMLUListElement>(null)

  useEffect(() => {
    if (projects.length === 0 || !list.current) return
    return observeVisibleItems(list.current, (visible) => {
      const [only] = visible
      if (only !== undefined && visible.size === 1) onAttention(only)
    })
  }, [projects, onAttention])

  if (projects.length === 0) return null

  return (
    <Section title={messages.home.featured} controls={<ProjectRowControls title={messages.home.featured} row={list} />}>
      <ProjectGrid ref={list} label={messages.home.featured}>
        {projects.map((item, index) => (
          <FeaturedProjectItem key={item.project.id} {...item} onAttention={() => onAttention(index)} />
        ))}
      </ProjectGrid>
    </Section>
  )
}
