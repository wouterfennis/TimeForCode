import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { appSettings } from './app.settings'
import { useSlowLoad } from './useSlowLoad'

describe('useSlowLoad', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  const startLoading = () => renderHook(({ isLoading }) => useSlowLoad(isLoading), { initialProps: { isLoading: true } })

  it('stays false for a load that ends within the spinner delay', () => {
    const hook = startLoading()

    act(() => vi.advanceTimersByTime(appSettings.spinnerDelayMs - 1))
    hook.rerender({ isLoading: false })
    act(() => vi.advanceTimersByTime(appSettings.spinnerDelayMs))

    expect(hook.result.current).toBe(false)
  })

  it('turns true once a load takes longer, and stays true when the page arrives', () => {
    const hook = startLoading()

    act(() => vi.advanceTimersByTime(appSettings.spinnerDelayMs))
    hook.rerender({ isLoading: false })

    expect(hook.result.current).toBe(true)
  })

  it('starts the next load at false again', () => {
    const hook = startLoading()
    act(() => vi.advanceTimersByTime(appSettings.spinnerDelayMs))
    hook.rerender({ isLoading: false })

    hook.rerender({ isLoading: true })
    act(() => vi.advanceTimersByTime(0))

    expect(hook.result.current).toBe(false)
  })
})
