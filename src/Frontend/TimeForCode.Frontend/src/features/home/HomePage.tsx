import { Page } from '@/components/Page'
import { messages } from '@/messages/en'

// TODO(#216): the hero, "How it works" and the featured projects.
/** The home page; a placeholder until #216. */
export function HomePage() {
  return (
    <Page heading={messages.home.heading}>
      <p>{messages.home.intro}</p>
    </Page>
  )
}
