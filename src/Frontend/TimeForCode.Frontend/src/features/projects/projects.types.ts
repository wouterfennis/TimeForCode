import type { projectsSettings } from './projects.settings'

export type ImageLoading = 'eager' | 'lazy'

/** 2 on a page whose cards are its main content; 3 inside a section with its own heading. */
export type CardHeadingLevel = 2 | 3

/** -1 is back, 1 is further. */
export type ScrollDirection = -1 | 1

/** A page to link to, or a gap that stands for two or more pages in between. */
export type PageNumber = number | 'gap'

export type PageSize = (typeof projectsSettings.pageSizes)[number]

/** Changes the list to another page; resolves once that page is shown, or the visitor went elsewhere. */
export type GoToPage = (page: number) => Promise<void>

/** How the results change on another page: the current cards fade out, then the new ones fade in. */
export type ResultsChange = 'leaving' | 'arriving' | 'none'
