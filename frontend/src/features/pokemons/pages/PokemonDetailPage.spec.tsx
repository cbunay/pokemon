import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router'
import PokemonDetailPage from '../pages/PokemonDetailPage'
import { usePokemon } from '@/services/usePokemonApi'
import type { Pokemon } from '@/types'

// Mock the usePokemon hook
vi.mock('@/services/usePokemonApi', () => ({
  usePokemon: vi.fn(),
}))

const mockPokemon: Pokemon = {
  id: 1,
  order: 1,
  name: 'Bulbasaur',
  image: 'https://example.com/bulbasaur.png',
  types: ['grass', 'poison'],
  weight: 69,
  height: 7,
  abilities: ['overgrow', 'chlorophyll'],
  baseStats: [
    { name: 'hp', stat: 45 },
    { name: 'attack', stat: 49 },
    { name: 'defense', stat: 49 },
    { name: 'special-attack', stat: 65 },
    { name: 'special-defense', stat: 65 },
    { name: 'speed', stat: 45 },
  ],
  description: 'There is a plant seed on its back right from the day this Pokémon is born.',
}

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
    <MemoryRouter initialEntries={['/pokemon/bulbasaur']}>
      <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
    </MemoryRouter>
  )
}

describe('PokemonDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Mock usePokemon to return our mock Pokemon
    ;(usePokemon as ReturnType<typeof vi.fn>).mockReturnValue({
      data: mockPokemon,
      isLoading: false,
      error: null,
    })
  })

  it('renders Pokemon name and number', () => {
    renderWithProviders(<PokemonDetailPage />)

    // Pokemon name appears multiple times (back button and header)
    expect(screen.getAllByText(/bulbasaur/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/#001/i)).toBeInTheDocument()
  })

  it('renders back button', () => {
    renderWithProviders(<PokemonDetailPage />)

    const backButton = screen.getByRole('link', { name: /back/i })
    expect(backButton).toBeInTheDocument()
    expect(backButton).toHaveAttribute('href', '/')
  })

  it('renders Pokemon image', () => {
    renderWithProviders(<PokemonDetailPage />)

    const image = screen.getByAltText(/bulbasaur/i)
    expect(image).toBeInTheDocument()
    expect(image).toHaveAttribute('src', mockPokemon.image)
  })

  it('renders type badges below image', () => {
    renderWithProviders(<PokemonDetailPage />)

    expect(screen.getByText(/grass/i)).toBeInTheDocument()
    expect(screen.getByText(/poison/i)).toBeInTheDocument()
  })

  it('renders navigation arrows for Pokemon with ID > 1', () => {
    const pokemonWithId2 = { ...mockPokemon, id: 2 }
    ;(usePokemon as ReturnType<typeof vi.fn>).mockReturnValue({
      data: pokemonWithId2,
      isLoading: false,
      error: null,
    })

    renderWithProviders(<PokemonDetailPage />)

    const prevButton = screen.getByRole('button', { name: /previous pokemon/i })
    const nextButton = screen.getByRole('button', { name: /next pokemon/i })
    expect(prevButton).toBeInTheDocument()
    expect(nextButton).toBeInTheDocument()
  })

  it('does not show previous arrow for first Pokemon', () => {
    const firstPokemon = { ...mockPokemon, id: 1 }
    ;(usePokemon as ReturnType<typeof vi.fn>).mockReturnValue({
      data: firstPokemon,
      isLoading: false,
      error: null,
    })

    renderWithProviders(<PokemonDetailPage />)

    const prevButton = screen.queryByRole('button', { name: /previous pokemon/i })
    expect(prevButton).not.toBeInTheDocument()
  })

  it('shows About section content', () => {
    renderWithProviders(<PokemonDetailPage />)

    expect(screen.getByText(/about/i)).toBeInTheDocument()
    expect(screen.getByText(/plant seed/i)).toBeInTheDocument()
    expect(screen.getByText(/weight/i)).toBeInTheDocument()
    expect(screen.getByText(/height/i)).toBeInTheDocument()
    expect(screen.getByText(/abilities/i)).toBeInTheDocument()
  })

  it('shows Base Stats section content', () => {
    renderWithProviders(<PokemonDetailPage />)

    expect(screen.getByText(/base stats/i)).toBeInTheDocument()
    expect(screen.getAllByText(/HP/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/ATK/i).length).toBeGreaterThan(0)
  })

  it('displays both About and Base Stats sections without tabs', () => {
    renderWithProviders(<PokemonDetailPage />)

    // Both sections should be visible simultaneously (no tabs)
    expect(screen.getByText(/about/i)).toBeInTheDocument()
    expect(screen.getByText(/base stats/i)).toBeInTheDocument()
    expect(screen.getByText(/plant seed/i)).toBeInTheDocument()
    expect(screen.getAllByText(/HP/i).length).toBeGreaterThan(0)
    // Verify no tab buttons exist
    const tabButtons = screen.queryAllByRole('button', { name: /about|base stats/i })
    expect(tabButtons.length).toBe(0)
  })

  it('shows loading state', () => {
    ;(usePokemon as ReturnType<typeof vi.fn>).mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
    })

    renderWithProviders(<PokemonDetailPage />)
    expect(screen.getByText(/loading/i)).toBeInTheDocument()
  })

  it('shows error state', () => {
    ;(usePokemon as ReturnType<typeof vi.fn>).mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error('Not found'),
    })

    renderWithProviders(<PokemonDetailPage />)
    expect(screen.getByText(/pokemon not found/i)).toBeInTheDocument()
  })
})
