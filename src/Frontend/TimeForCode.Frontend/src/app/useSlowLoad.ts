import { useEffect, useState } from 'react'
import { appSettings } from './app.settings'

/**
 * True once a load has taken longer than `appSettings.spinnerDelayMs`, and still true in the render in which the page
 * arrives, so that page can wait for the spinner to fade out. False again from the first render of the next load.
 */
export const useSlowLoad = (isLoading: boolean) => {
  const [isSlow, setIsSlow] = useState(false)
  const [wasLoading, setWasLoading] = useState(isLoading)

  if (isLoading !== wasLoading) {
    setWasLoading(isLoading)
    if (isLoading) setIsSlow(false)
  }

  useEffect(() => {
    if (!isLoading) return
    const timer = setTimeout(() => setIsSlow(true), appSettings.spinnerDelayMs)
    return () => clearTimeout(timer)
  }, [isLoading])

  return isSlow
}
