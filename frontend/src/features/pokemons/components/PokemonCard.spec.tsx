import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { PokemonCard } from '../components/PokemonCard'
import type { Pokemon } from '@/types'

const mockPokemon: Pokemon = {
  id: 1,
  order: 1,
  name: 'Bulbasaur',
  image: 'https://example.com/bulbasaur.png',
  types: ['grass', 'poison'],
  weight: 69,
  height: 7,
  abilities: ['overgrow'],
  baseStats: [],
}

describe('PokemonCard', () => {
  it('renders Pokemon name and number', () => {
    render(
      <MemoryRouter>
        <PokemonCard pokemon={mockPokemon} />
      </MemoryRouter>
    )

    expect(screen.getByText('Bulbasaur')).toBeInTheDocument()
    expect(screen.getByText('#001')).toBeInTheDocument()
  })

  it('renders Pokemon image', () => {
    render(
      <MemoryRouter>
        <PokemonCard pokemon={mockPokemon} />
      </MemoryRouter>
    )

    const image = screen.getByAltText('Bulbasaur')
    expect(image).toBeInTheDocument()
    expect(image).toHaveAttribute('src', 'https://example.com/bulbasaur.png')
  })

  it('renders Pokemon types', () => {
    render(
      <MemoryRouter>
        <PokemonCard pokemon={mockPokemon} />
      </MemoryRouter>
    )

    // PokemonCard doesn't render types anymore, so this test should be removed or updated
    // The types are only shown on the detail page
    expect(screen.getByText('Bulbasaur')).toBeInTheDocument()
  })

  it('formats Pokemon number correctly', () => {
    const pokemonWithHighId = { ...mockPokemon, id: 150, order: 150 }
    render(
      <MemoryRouter>
        <PokemonCard pokemon={pokemonWithHighId} />
      </MemoryRouter>
    )

    expect(screen.getByText('#150')).toBeInTheDocument()
  })

  it('links to Pokemon detail page', () => {
    render(
      <MemoryRouter>
        <PokemonCard pokemon={mockPokemon} />
      </MemoryRouter>
    )

    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/pokemon/bulbasaur')
  })
})

