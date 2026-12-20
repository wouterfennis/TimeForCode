import { fireEvent, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Image } from './Image'

afterEach(() => {
  vi.restoreAllMocks()
})

const renderImage = () => render(<Image src="/picture.png" alt="" />).container.querySelector('img')!

describe('Image', () => {
  it('stays invisible until it has loaded, and then fades in', () => {
    const image = renderImage()
    expect(image).toHaveAttribute('data-loaded', 'false')

    fireEvent.load(image)

    expect(image).toHaveAttribute('data-loaded', 'true')
  })

  it('shows at once when the browser already has the image', () => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true)
    vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(1200)

    expect(renderImage()).toHaveAttribute('data-loaded', 'true')
  })
})
