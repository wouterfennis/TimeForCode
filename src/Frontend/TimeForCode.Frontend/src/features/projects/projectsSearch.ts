import type { SearchMiddleware, SearchSchemaInput } from '@tanstack/react-router'
import { projectsSettings } from './projects.settings'

export type PageSize = (typeof projectsSettings.pageSizes)[number]

/** The list's state in the address: shared links and a reload show the same results. An empty string means no filter. */
export interface ProjectsSearch {
  page: number
  pageSize: PageSize
  q: string
  language: string
}

/** Left out of the address, so a plain link to the list stays `/projects`. */
export const defaultProjectsSearch = { page: 1, pageSize: projectsSettings.defaultPageSize, q: '', language: '' } satisfies ProjectsSearch

/**
 * Leaves the defaults out of the address, so a plain link to the list stays `/projects`. Once a page or filter is named,
 * the page size stays in too: otherwise the remembered size of whoever opens the link (or goes Back to it) would decide
 * which projects that page shows.
 */
export const stripProjectsDefaults: SearchMiddleware<ProjectsSearch> = ({ search, next }) => {
  const result = next(search)
  const named = Object.entries(result).filter(([key, value]) => value !== defaultProjectsSearch[key as keyof ProjectsSearch])
  // Typed as the full search, as the router does for its own stripSearchParams; the fields left out are its defaults.
  return (named.length === 0 ? {} : { ...Object.fromEntries(named), pageSize: result.pageSize }) as ProjectsSearch
}

/** What a link to the list may name: any of the fields, or none. */
export type ProjectsSearchInput = Partial<ProjectsSearch> & SearchSchemaInput

const toPageSize = (value: unknown) => projectsSettings.pageSizes.find((size) => size === Number(value))

/** Without storage (private mode, blocked), the default applies. */
const rememberedPageSize = (): PageSize => {
  try {
    return toPageSize(localStorage.getItem(projectsSettings.pageSizeStorageKey)) ?? projectsSettings.defaultPageSize
  } catch {
    return projectsSettings.defaultPageSize
  }
}

export const rememberPageSize = (pageSize: PageSize) => {
  try {
    localStorage.setItem(projectsSettings.pageSizeStorageKey, String(pageSize))
  } catch {
    // Without storage the choice lasts for this visit only.
  }
}

const validPage = (value: unknown) => {
  const page = Number(value)
  return Number.isInteger(page) && page >= 1 && page <= projectsSettings.maxPage ? page : 1
}

/** The address reads `?q=2024` as a number and `?q=true` as a boolean; both are still text to search for. */
const validText = (value: unknown) =>
  ['string', 'number', 'boolean'].includes(typeof value) ? String(value).trim().slice(0, projectsSettings.maxSearchLength) : ''

const validLanguage = (value: unknown) => (projectsSettings.languages.some((language) => language === value) ? String(value) : '')

/**
 * Anything in the address that the list cannot use falls back to its default, so a bad link still shows projects. Typed
 * as optional fields, so a link names only what it changes; the values are still checked, since an address can hold any.
 */
export const validateProjectsSearch = (search: ProjectsSearchInput): ProjectsSearch => ({
  page: validPage(search.page),
  pageSize: toPageSize(search.pageSize) ?? rememberedPageSize(),
  q: validText(search.q),
  language: validLanguage(search.language),
})
