import { Spinner } from '@/components/Spinner'
import { messages } from '@/messages/en'

interface PageSpinnerProps {
  /** Only after `appSettings.spinnerDelayMs`, so a page that arrives sooner shows nothing. */
  readonly isShown: boolean
}

/**
 * Stays mounted in the app shell, so it can fade out over the page that has arrived. Its text comes and goes instead,
 * since screen readers announce a change of a live region's text, not a live region that only becomes visible.
 */
export const PageSpinner = ({ isShown }: PageSpinnerProps) => {
  return (
    <div className="page-spinner" data-shown={isShown} data-testid="page-spinner">
      <Spinner label={isShown ? messages.pageLoading : ''} />
    </div>
  )
}
