import { useEffect, useState } from 'react'
import { appSettings } from './app.settings'

/**
 * True once a load has taken longer than `appSettings.spinnerDelayMs`, and still true in the render in which the page
 * arrives, so that page can wait for the spinner to fade out. The next load starts it at false again.
 */
export const useSlowLoad = (isLoading: boolean) => {
  const [isSlow, setIsSlow] = useState(false)

  useEffect(() => {
    if (!isLoading) {
      return
    }
    const reset = setTimeout(() => setIsSlow(false))
    const slow = setTimeout(() => setIsSlow(true), appSettings.spinnerDelayMs)
    return () => {
      clearTimeout(reset)
      clearTimeout(slow)
    }
  }, [isLoading])

  return isSlow
}
