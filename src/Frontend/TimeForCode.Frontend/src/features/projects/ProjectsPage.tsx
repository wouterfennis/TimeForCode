import { getRouteApi, useRouter } from '@tanstack/react-router'
import { Suspense } from 'react'
import { Page } from '@/components/Page'
import { messages } from '@/messages/en'
import { ProjectList } from './ProjectList'

/** The route this page belongs to, for its typed search and loader data. */
const route = getRouteApi('/projects')

/** The public project list, at /projects. */
export const ProjectsPage = () => {
  const { projects } = route.useLoaderData()
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const router = useRouter()

  return (
    <Page title={messages.projects.title}>
      <Suspense fallback={<output>{messages.projects.loading}</output>}>
        <ProjectList
          projects={projects}
          page={search.page}
          pageSize={search.pageSize}
          isFiltered={search.q !== '' || search.language !== ''}
          onClearFilters={() => navigate({ search: { pageSize: search.pageSize } })}
          onRetry={() => router.invalidate()}
        />
      </Suspense>
    </Page>
  )
}
