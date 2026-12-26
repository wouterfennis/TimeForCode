import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PageSpinner } from './PageSpinner'

describe('PageSpinner', () => {
  it('says the page is loading only once it is shown, so screen readers announce the change', () => {
    const { rerender } = render(<PageSpinner isShown={false} />)
    expect(screen.getByRole('status')).toHaveTextContent(/^$/)

    rerender(<PageSpinner isShown />)

    expect(screen.getByRole('status')).toHaveTextContent('Loading the page…')
  })
})
