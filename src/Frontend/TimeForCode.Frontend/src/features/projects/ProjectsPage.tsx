import { getRouteApi } from '@tanstack/react-router'
import { Suspense } from 'react'
import { Page } from '@/components/Page'
import { messages } from '@/messages/en'
import { ProjectList } from './ProjectList'

/** The route this page belongs to, for its typed loader data. */
const route = getRouteApi('/projects')

/** The public project list, at /projects. */
export const ProjectsPage = () => {
  const { projects } = route.useLoaderData()

  return (
    <Page title={messages.projects.title}>
      <Suspense fallback={<output>{messages.projects.loading}</output>}>
        <ProjectList projects={projects} />
      </Suspense>
    </Page>
  )
}
