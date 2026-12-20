import type { ReactNode } from 'react'
import { messages } from '@/messages/en'

/** The document title, the visible heading (the title unless given) and the page content. */
interface PageProps {
  /** Names the page in the document title; leave it out for the home page, which is titled after the product. */
  readonly title?: string
  /** The text of the page's only `h1`; the title by default. */
  readonly heading?: string
  readonly children: ReactNode
}

/** The frame every page shares: its document title and its main heading, which receives the focus after a navigation. */
export const Page = ({ title, heading = title, children }: PageProps) => {
  return (
    <>
      <title>{title ? messages.pageTitle(title) : messages.title}</title>
      <h1 tabIndex={-1}>{heading}</h1>
      {children}
    </>
  )
}
