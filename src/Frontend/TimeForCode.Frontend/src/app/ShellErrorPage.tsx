import { PageWidth } from '@/components/PageWidth'
import { ErrorPage } from './ErrorPage'

/** The error page for when the shell itself crashed, so without its header and footer. */
export const ShellErrorPage = () => {
  return (
    <main>
      <PageWidth>
        <ErrorPage />
      </PageWidth>
    </main>
  )
}
