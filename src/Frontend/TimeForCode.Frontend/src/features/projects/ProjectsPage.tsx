import { getRouteApi } from '@tanstack/react-router'
import { Suspense } from 'react'
import { Page } from '@/components/Page'
import { messages } from '@/messages/en'
import { ProjectList } from './ProjectList'

const route = getRouteApi('/projects')

export function ProjectsPage() {
  const { projects } = route.useLoaderData()

  return (
    <Page title={messages.projects.title}>
      <Suspense fallback={<output>{messages.projects.loading}</output>}>
        <ProjectList projects={projects} />
      </Suspense>
    </Page>
  )
}
