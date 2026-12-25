import { fireEvent, render, screen } from '@testing-library/react'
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

  it('makes room for a placeholder when it cannot be loaded, and tells the page', () => {
    const onError = vi.fn<() => void>()
    const { container } = render(<Image src="/picture.png" alt="" className="tile" onError={onError} />)

    fireEvent.error(container.querySelector('img')!)

    expect(container.querySelector('img')).toBeNull()
    expect(container.firstElementChild).toHaveClass('tile')
    expect(container.querySelector('svg')).toBeInTheDocument()
    expect(onError).toHaveBeenCalledOnce()
  })

  it('leaves out the picture of a plain placeholder', () => {
    const { container } = render(<Image src="/picture.png" alt="" placeholder="plain" />)

    fireEvent.error(container.querySelector('img')!)

    expect(container.querySelector('[data-placeholder]')).toBeInTheDocument()
    expect(container.querySelector('svg')).toBeNull()
  })

  it('keeps the name of an image that means something', () => {
    const { container } = render(<Image src="/picture.png" alt="The team" />)

    fireEvent.error(container.querySelector('img')!)

    expect(screen.getByRole('img', { name: 'The team' })).toBeInTheDocument()
  })

  it('tries again when it gets another address', () => {
    const { container, rerender } = render(<Image src="/picture.png" alt="" />)
    fireEvent.error(container.querySelector('img')!)

    rerender(<Image src="/other.png" alt="" />)

    expect(container.querySelector('img')).toHaveAttribute('src', '/other.png')
  })
})
