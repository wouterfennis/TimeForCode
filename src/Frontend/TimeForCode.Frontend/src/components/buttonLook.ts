import styles from './Button.module.css'

/** The looks of a button: `primary` is the page's main next step; `quiet` has no border or fill until hover or focus, for buttons inside a bar such as the header. */
export type ButtonVariant = 'default' | 'primary' | 'quiet'

/** The class names of a button's look, for a link that needs options `PageLink` does not pass on, such as search parameters. */
export const lookOf = (variant: ButtonVariant) => (variant === 'default' ? styles.button : `${styles.button} ${styles[variant]}`)
