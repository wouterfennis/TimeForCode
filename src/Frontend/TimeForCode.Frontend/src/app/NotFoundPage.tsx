import { PageLink } from '@/components/Button'
import { StatusPage } from '@/components/StatusPage'
import { messages } from '@/messages/en'
import { NotFoundPicture } from './NotFoundPicture'

export const NotFoundPage = () => {
  return (
    <StatusPage image={<NotFoundPicture />} {...messages.notFound}>
      <PageLink to="/" variant="primary">
        {messages.goHome}
      </PageLink>
      <PageLink to="/projects">{messages.browseProjects}</PageLink>
    </StatusPage>
  )
}
