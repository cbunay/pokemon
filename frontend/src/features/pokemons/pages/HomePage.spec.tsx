import { describe, it, expect } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router'
import { HomePage } from '../pages/HomePage'

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })

const renderWithProviders = (ui: React.ReactElement) => {
  const queryClient = createTestQueryClient()
  return render(
    <MemoryRouter>
      <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
    </MemoryRouter>
  )
}

describe('HomePage', () => {
  it('renders header with Pokédex title', () => {
    renderWithProviders(<HomePage />)
    expect(screen.getByText(/pokédex/i)).toBeInTheDocument()
  })

  it('renders search bar', () => {
    renderWithProviders(<HomePage />)
    expect(screen.getByPlaceholderText(/search/i)).toBeInTheDocument()
  })

  it('renders sort button', () => {
    renderWithProviders(<HomePage />)
    expect(screen.getByRole('button', { name: /sort/i })).toBeInTheDocument()
  })

  it('displays Pokemon list', async () => {
    renderWithProviders(<HomePage />)

    await waitFor(() => {
      expect(screen.getByText('Bulbasaur')).toBeInTheDocument()
    })
  })

  it('filters Pokemon when searching', async () => {
    const user = userEvent.setup()
    renderWithProviders(<HomePage />)

    await waitFor(() => {
      expect(screen.getByText('Bulbasaur')).toBeInTheDocument()
    })

    const searchInput = screen.getByPlaceholderText(/search/i)
    await user.type(searchInput, 'Charmander')

    await waitFor(() => {
      expect(screen.queryByText('Bulbasaur')).not.toBeInTheDocument()
      expect(screen.getByText('Charmander')).toBeInTheDocument()
    })
  })
})

