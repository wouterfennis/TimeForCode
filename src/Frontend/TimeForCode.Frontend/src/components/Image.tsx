import { type ComponentProps, useState } from 'react'
import styles from './Image.module.css'

/** A content image that fades in once it has loaded; at once when the browser already has it. Use it for every image from outside the app. */
export const Image = ({ alt, className = '', ...props }: Readonly<Omit<ComponentProps<'img'>, 'ref' | 'onLoad'> & { alt: string }>) => {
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
