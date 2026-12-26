import { type AnyRouteMatch, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { focusPageHeading, scrollToTop } from '@/utils/pageTop'
import type { ProjectsResult } from './projects'
import { projectsSettings } from './projects.settings'
import type { GoToPage, ResultsChange } from './projects.types'

type Projects = Promise<ProjectsResult>

/**
 * The projects of a preloaded page, once they are there; nothing if the router did not preload it. Wrapped in an object,
 * because an async function would otherwise hand on what the promise resolves to, not the promise the page reads.
 */
const preloadedProjects = async (matches: Promise<AnyRouteMatch[] | undefined>) => {
  const match = (await matches)?.find((candidate) => candidate.routeId === '/projects')
  const projects = match?.loaderData?.projects as Projects | undefined
  await projects
  return { projects }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Another page of the list. From the click the current cards dim while the next page loads and the page scrolls up to
 * the top. Once both are done, the current cards fade out and the new ones fade in, so the cards never change under a
 * moving page. The focus moves to the heading, because the link that was clicked is replaced.
 *
 * Each state holds the projects it belongs to, so it ends by itself once other projects are shown.
 */
export const usePageChange = (shownProjects: Projects) => {
  const router = useRouter()
  const [changingFrom, setChangingFrom] = useState<Projects>()
  const [leavingFrom, setLeavingFrom] = useState<Projects>()
  const [arrivingTo, setArrivingTo] = useState<Projects>()

  const goToPage: GoToPage = async (page) => {
    const clickedAt = router.latestLocation.href
    /** The visitor went somewhere else in the meantime: that choice wins. */
    const isOverridden = () => router.latestLocation.href !== clickedAt
    setChangingFrom(shownProjects)
    const next = preloadedProjects(router.preloadRoute({ to: '/projects', search: (previous) => ({ ...previous, page }) }))
    const [{ projects }] = await Promise.all([next, scrollToTop()])
    if (isOverridden()) return
    if (projects) {
      setLeavingFrom(shownProjects)
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      await wait(reduceMotion ? 0 : projectsSettings.cardsFadeOutMs)
      if (isOverridden()) return
      setArrivingTo(projects)
    }
    focusPageHeading()
    await router.navigate({ to: '/projects', search: (previous) => ({ ...previous, page }), resetScroll: false })
  }

  const change = (): ResultsChange => {
    if (leavingFrom === shownProjects) return 'leaving'
    if (arrivingTo === shownProjects) return 'arriving'
    return 'none'
  }

  return { isChanging: changingFrom === shownProjects, change: change(), goToPage }
}
