import { useEffect, useEffectEvent, useState } from 'react'
import { projectsSettings } from './projects.settings'

/**
 * The text in the search field, which searches once the visitor stops typing: one request per pause, since every
 * anonymous visitor shares the API's rate limit (#260). Follows the address when it changes from elsewhere, such as
 * "Clear filters" or the back button.
 */
export const useSearchText = (searched: string, onSearch: (text: string) => void) => {
  const [text, setText] = useState(searched)
  const [lastSearched, setLastSearched] = useState(searched)
  const search = useEffectEvent(onSearch)

  if (searched !== lastSearched) {
    setLastSearched(searched)
    setText(searched)
  }

  useEffect(() => {
    if (text.trim() === searched) return
    const timer = setTimeout(() => search(text), projectsSettings.searchDelayMs)
    return () => clearTimeout(timer)
  }, [text, searched])

  return [text, setText] as const
}
