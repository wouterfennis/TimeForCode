import small from '@/assets/error-480.webp'
import medium from '@/assets/error-672.webp'
import large from '@/assets/error-960.webp'
import { StatusPicture } from '@/components/StatusPicture'
import { messages } from '@/messages/en'

/** A torn "OOPS" on an old television, with a worried robot holding on to it. */
export const ErrorPicture = () => {
  return <StatusPicture small={small} medium={medium} large={large} fallback={messages.errorPicture} />
}
