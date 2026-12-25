import small from '@/assets/not-found-480.webp'
import medium from '@/assets/not-found-672.webp'
import large from '@/assets/not-found-960.webp'
import { StatusPicture } from '@/components/StatusPicture'
import { messages } from '@/messages/en'

/** "404" on an old television, with a ghost as the zero. */
export const NotFoundPicture = () => {
  return <StatusPicture small={small} medium={medium} large={large} fallback={messages.notFoundPicture} />
}
