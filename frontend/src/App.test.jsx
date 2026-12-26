import { render, screen } from '@testing-library/react'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'

beforeAll(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

describe('App', () => {
  it('renders the landing page at the default route', () => {
    window.location.hash = '#top'
    render(<App />)

    expect(screen.getByRole('heading', { name: /code together/i })).toBeTruthy()
  })
})
