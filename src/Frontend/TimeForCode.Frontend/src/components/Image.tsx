import { type ComponentProps, useState } from 'react'
import styles from './Image.module.css'
import type { PlaceholderLook } from './image.types'
import { ImagePlaceholder } from './ImagePlaceholder'

interface ImageProps extends Omit<ComponentProps<'img'>, 'ref' | 'onLoad'> {
  readonly src: string
  readonly alt: string
  readonly placeholder?: PlaceholderLook
}

/**
 * A content image that fades in once it has loaded; at once when the browser already has it. Shows a placeholder when
 * it cannot be loaded. Use it for every image from outside the app.
 */
export const Image = ({ src, alt, className = '', placeholder = 'picture', onError, ...props }: ImageProps) => {
  const [loaded, setLoaded] = useState(false)
  const [failedSrc, setFailedSrc] = useState('')

  if (src === failedSrc) return <ImagePlaceholder alt={alt} className={className} look={placeholder} />

  return (
    <img
      {...props}
      src={src}
      alt={alt}
      ref={(image) => {
        if (image?.complete && image.naturalWidth > 0) setLoaded(true)
      }}
      data-loaded={loaded}
      className={`${styles.image} ${className}`}
      onLoad={() => setLoaded(true)}
      onError={(event) => {
        setFailedSrc(src)
        onError?.(event)
      }}
    />
  )
}
