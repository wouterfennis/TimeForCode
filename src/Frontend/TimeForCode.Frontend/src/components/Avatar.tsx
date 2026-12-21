import styles from './Avatar.module.css'

interface AvatarProps {
  readonly name: string
}

/**
 * A user's picture: for now the first letter of their name, because the BFF's content security policy does not
 * allow images from GitHub. Decorative; the control it sits in names the user.
 */
export const Avatar = ({ name }: AvatarProps) => {
  return (
    <span className={styles.avatar} aria-hidden="true">
      {name.charAt(0).toUpperCase()}
    </span>
  )
}
