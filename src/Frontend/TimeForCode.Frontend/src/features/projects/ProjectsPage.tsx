import { getRouteApi, useRouter } from '@tanstack/react-router'
import { Suspense } from 'react'
import { Page } from '@/components/Page'
import { messages } from '@/messages/en'
import { ProjectFilters } from './ProjectFilters'
import { ProjectList } from './ProjectList'
import { ProjectListSkeleton } from './ProjectListSkeleton'
import { type PageSize, type ProjectsSearch, projectsSearchKey, rememberPageSize } from './projectsSearch'

/** The route this page belongs to, for its typed search and loader data. */
const route = getRouteApi('/projects')

/** The public project list, at /projects. */
export const ProjectsPage = () => {
  const { projects } = route.useLoaderData()
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const router = useRouter()

  /** Any change of the results starts again at the first page. */
  const changeSearch = (change: Partial<ProjectsSearch>) => navigate({ search: (previous) => ({ ...previous, ...change, page: 1 }) })

  const choosePageSize = (pageSize: PageSize) => {
    rememberPageSize(pageSize)
    void changeSearch({ pageSize })
  }

  return (
    <Page title={messages.projects.title}>
      <ProjectFilters
        search={search}
        onSearch={(q) => void changeSearch({ q })}
        onLanguage={(language) => void changeSearch({ language })}
        onPageSize={choosePageSize}
      />
      {/* A new boundary per search shows the placeholders again until its results arrive. */}
      <Suspense key={projectsSearchKey(search)} fallback={<ProjectListSkeleton count={search.pageSize} />}>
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
