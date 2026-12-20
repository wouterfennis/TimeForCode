import styles from './ProjectCardSkeleton.module.css'

/** Stands in for a project card while it loads, at the size of the card. Hidden from screen readers; the list says that it is loading. */
export function ProjectCardSkeleton() {
  return (
    <div className={styles.card} aria-hidden="true" data-testid="card-skeleton">
      <div className={styles.media} />
      <div className={styles.body}>
        <div className={styles.name} />
        <div className={styles.description} />
        <div className={styles.facts} />
        <div className={styles.facts} />
      </div>
    </div>
  )
}
