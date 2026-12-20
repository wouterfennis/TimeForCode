import styles from './PaperPlanes.module.css'

/** The page background: three sheets in tones of the primary colour. Decorative, and drawn in CSS, so there is no image to load. */
export const PaperPlanes = () => {
  return (
    <div aria-hidden="true" className={styles.background}>
      <div className={styles.middle} />
      <div className={styles.near} />
      <div className={styles.far} />
    </div>
  )
}
