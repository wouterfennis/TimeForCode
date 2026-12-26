import styles from './ProjectCardSkeleton.module.css'

/** Hidden from screen readers; the list says that it is loading. */
export const ProjectCardSkeleton = () => {
  return (
    <div className={styles.card} aria-hidden="true" data-testid="card-skeleton">
      <div className={styles.media} />
      <div className={styles.body}>
        <div className={styles.name} />
        <div className={styles.description} />
        <div className={styles.facts}>
          <div className={styles.fact} />
          <div className={styles.fact} />
        </div>
      </div>
    </div>
  )
}
