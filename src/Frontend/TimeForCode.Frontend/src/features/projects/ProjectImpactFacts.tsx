import { use } from 'react'
import { Facts } from '@/components/Facts'
import { messages } from '@/messages/en'
import type { ProjectImpact } from './projectImpact'

interface ProjectImpactFactsProps {
  readonly impact: Promise<ProjectImpact | undefined>
}

/** The time a project has received, once loaded; nothing when there is none to show. */
export const ProjectImpactFacts = ({ impact }: ProjectImpactFactsProps) => {
  const loaded = use(impact)
  if (!loaded) return null

  return (
    <Facts label={messages.projects.impact}>
      <li>{messages.projects.hoursLogged(loaded.hoursLogged)}</li>
      <li>{messages.projects.progress(loaded.progressPercentage)}</li>
    </Facts>
  )
}
