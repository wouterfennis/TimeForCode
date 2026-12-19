import { use } from 'react'
import { Section } from '@/components/Section'
import { ProjectGrid } from '@/features/projects/ProjectGrid'
import { messages } from '@/messages/en'
import { FeaturedProjectItem } from './FeaturedProjectItem'
import type { FeaturedProject } from './homeData'

/** The projects, and what to do when the pointer or the focus reaches one of them. */
type FeaturedProjectsProps = Readonly<{ featured: Promise<FeaturedProject[]>; onAttention: (index: number) => void }>

/** The featured projects as cards; nothing at all when there are none. */
export function FeaturedProjects({ featured, onAttention }: FeaturedProjectsProps) {
  const projects = use(featured)
  if (projects.length === 0) return null

  return (
    <Section title={messages.home.featured}>
      <ProjectGrid label={messages.home.featured}>
        {projects.map((item, index) => (
          <FeaturedProjectItem key={item.project.id} {...item} onAttention={() => onAttention(index)} />
        ))}
      </ProjectGrid>
    </Section>
  )
}
