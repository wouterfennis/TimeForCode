import { useRouter } from '@tanstack/react-router'
import { useRef, useState } from 'react'
import { focusPageHeading, scrollToTop } from '@/utils/pageTop'
import type { GoToPage } from './projects.types'

/**
 * Another page of the list: requested and shown as loading from the click, but shown only once the page has scrolled up
 * to the top, so the cards never change under a moving page. The focus moves to the heading, because the link that was
 * clicked is replaced. Of several clicks during the scroll, the last one wins.
 */
export const usePageChange = () => {
  const router = useRouter()
  const [isChanging, setIsChanging] = useState(false)
  const latestRequest = useRef(0)

  const goToPage: GoToPage = async (page) => {
    const request = ++latestRequest.current
    const clickedAt = router.latestLocation.href
    setIsChanging(true)
    try {
      void router.preloadRoute({ to: '/projects', search: (previous) => ({ ...previous, page }) })
      await scrollToTop()
      // The visitor went somewhere else while the page scrolled up: that choice wins.
      if (request !== latestRequest.current || router.latestLocation.href !== clickedAt) return
      focusPageHeading()
      await router.navigate({ to: '/projects', search: (previous) => ({ ...previous, page }), resetScroll: false })
    } finally {
      if (request === latestRequest.current) setIsChanging(false)
    }
  }

  return { isChanging, goToPage }
}
