import { Button, PageLink } from '@/components/Button'
import { StatusPage } from '@/components/StatusPage'
import { messages } from '@/messages/en'
import { ErrorPicture } from './ErrorPicture'

/** Shows in place of a page that crashed or could not load. Never shows the error itself. */
export const ErrorPage = () => {
  return (
    <StatusPage image={<ErrorPicture />} {...messages.error}>
      <Button variant="primary" onClick={() => window.location.reload()}>
        {messages.reload}
      </Button>
      <PageLink to="/">{messages.goHome}</PageLink>
    </StatusPage>
  )
}
