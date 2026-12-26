import { getRouteApi, useRouter } from '@tanstack/react-router'
import { Suspense, useDeferredValue, useRef } from 'react'
import { Page } from '@/components/Page'
import { messages } from '@/messages/en'
import { ProjectFilters } from './ProjectFilters'
import { ProjectList } from './ProjectList'
import { ProjectListSkeleton } from './ProjectListSkeleton'
import type { PageSize } from './projects.types'
import { type ProjectsSearch, rememberPageSize } from './projectsSearch'
import { ProjectsStatus } from './ProjectsStatus'
import { usePageChange } from './usePageChange'
import { useSearchText } from './useSearchText'

/** The route this page belongs to, for its typed search and loader data. */
const route = getRouteApi('/projects')

/** The public project list, at /projects. */
export const ProjectsPage = () => {
  const { projects } = route.useLoaderData()
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const router = useRouter()
  const searchField = useRef<HTMLInputElement>(null)
  const { isChanging, goToPage } = usePageChange()
  // While the next results load, the current ones stay on screen with the search they belong to.
  const shownProjects = useDeferredValue(projects)
  const shownSearch = useDeferredValue(search)
  const isFiltered = shownSearch.q !== '' || shownSearch.language !== ''

  /**
   * Any change of the results starts again at the first page; the controls are at the top, so the page stays where it is.
   * `replace` updates the current history entry instead of adding one, as for each pause while typing a search.
   */
  const changeSearch = (change: Partial<ProjectsSearch>, replace = false) =>
    navigate({ search: (previous) => ({ ...previous, ...change, page: 1 }), resetScroll: false, replace })

  const [text, setText] = useSearchText(search.q, (q) => void changeSearch({ q }, true))

  /** The button that cleared them is gone, so the focus goes to where the visitor would search again. */
  const clearFilters = () => {
    setText('')
    searchField.current?.focus()
    void navigate({ search: { pageSize: search.pageSize }, resetScroll: false })
  }

  const choosePageSize = (pageSize: PageSize) => {
    rememberPageSize(pageSize)
    void changeSearch({ pageSize })
  }

  return (
    <Page title={messages.projects.title}>
      <ProjectFilters
        search={search}
        text={text}
        searchFieldRef={searchField}
        onText={setText}
        onLanguage={(language) => void changeSearch({ language })}
        onPageSize={choosePageSize}
      />
      <output className="visually-hidden">
        <Suspense fallback={messages.projects.loading}>
          <ProjectsStatus projects={shownProjects} isFiltered={isFiltered} />
        </Suspense>
      </output>
      <Suspense fallback={<ProjectListSkeleton count={search.pageSize} />}>
        <ProjectList
          projects={shownProjects}
          isBusy={shownProjects !== projects || isChanging}
          page={shownSearch.page}
          pageSize={shownSearch.pageSize}
          isFiltered={isFiltered}
          onClearFilters={clearFilters}
          onRetry={() => router.invalidate()}
          onGoToPage={goToPage}
        />
      </Suspense>
    </Page>
  )
}
