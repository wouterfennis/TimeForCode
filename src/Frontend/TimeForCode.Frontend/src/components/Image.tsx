import { type ComponentProps, useState } from 'react'
import styles from './Image.module.css'

interface ImageProps extends Omit<ComponentProps<'img'>, 'ref' | 'onLoad'> {
  readonly alt: string
}

/** A content image that fades in once it has loaded; at once when the browser already has it. Use it for every image from outside the app. */
export const Image = ({ alt, className = '', ...props }: ImageProps) => {
  const [loaded, setLoaded] = useState(false)

  return (
    <img
      {...props}
      alt={alt}
      ref={(image) => {
        if (image?.complete && image.naturalWidth > 0) setLoaded(true)
      }}
      data-loaded={loaded}
      className={`${styles.image} ${className}`}
      onLoad={() => setLoaded(true)}
    />
  )
}
