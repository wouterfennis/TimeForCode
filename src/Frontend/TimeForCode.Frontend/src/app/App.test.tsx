import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { App } from './App'

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(null, { status: 401 }))))
})

afterEach(() => {
  vi.unstubAllGlobals()
})

it('starts on the home page inside the app shell', async () => {
  await act(async () => render(<App />))

  expect(await screen.findByRole('heading', { level: 1, name: 'Donate developer time to open source' })).toBeInTheDocument()
  expect(screen.getByRole('banner')).toBeInTheDocument()
})
