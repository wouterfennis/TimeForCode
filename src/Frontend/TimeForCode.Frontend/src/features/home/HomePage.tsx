import { Page } from '@/components/Page'
import { messages } from '@/messages/en'

/** The home page; a placeholder until #216. */
export const HomePage = () => {
  return (
    <Page heading={messages.home.heading}>
      <p>{messages.home.intro}</p>
    </Page>
  )
}
