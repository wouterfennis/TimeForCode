import { Suspense } from 'react'
import { useLoaderData } from 'react-router'
import { Page } from '@/components/Page'
import { messages } from '@/messages/en'
import { ProjectList } from './ProjectList'
import type { projectsLoader } from './projects'

export function ProjectsPage() {
  const { projects } = useLoaderData<typeof projectsLoader>()

  return (
    <Page title={messages.projects.title}>
      <Suspense fallback={<output>{messages.projects.loading}</output>}>
        <ProjectList projects={projects} />
      </Suspense>
    </Page>
  )
}
