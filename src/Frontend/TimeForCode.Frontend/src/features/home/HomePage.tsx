import { Page } from '@/components/Page'
import { messages } from '@/messages/en'

// TODO(#216): the hero, "How it works" and the featured projects.
export function HomePage() {
  return (
    <Page heading={messages.home.heading}>
      <p>{messages.home.intro}</p>
    </Page>
  )
}
