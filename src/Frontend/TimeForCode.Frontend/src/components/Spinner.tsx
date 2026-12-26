interface SpinnerProps {
  /** What is loading, read out by screen readers; it is not shown. */
  readonly label: string
}

/** Styled by `firstPaint.css`, which index.html's own spinner shares. */
export const Spinner = ({ label }: SpinnerProps) => {
  return (
    <output className="spinner">
      <span className="visually-hidden">{label}</span>
    </output>
  )
}
