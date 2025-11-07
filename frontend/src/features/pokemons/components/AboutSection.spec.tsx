import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AboutSection } from '../components/AboutSection'
import type { Pokemon } from '@/types'

const mockPokemon: Pokemon = {
  id: 1,
  order: 1,
  name: 'Bulbasaur',
  image: 'https://example.com/bulbasaur.png',
  types: ['grass', 'poison'],
  weight: 69,
  height: 7,
  abilities: ['overgrow', 'chlorophyll'],
  baseStats: [],
  description: 'There is a plant seed on its back right from the day this Pokémon is born.',
}

describe('AboutSection', () => {
  it('renders weight and height', () => {
    render(<AboutSection pokemon={mockPokemon} />)
    
    expect(screen.getByText(/6\.9 kg/i)).toBeInTheDocument()
    expect(screen.getByText(/0\.7 m/i)).toBeInTheDocument()
  })

  it('renders abilities', () => {
    render(<AboutSection pokemon={mockPokemon} />)
    
    expect(screen.getByText('overgrow')).toBeInTheDocument()
    expect(screen.getByText('chlorophyll')).toBeInTheDocument()
  })

  it('renders description', () => {
    render(<AboutSection pokemon={mockPokemon} />)
    
    expect(screen.getByText(/plant seed/i)).toBeInTheDocument()
  })

  it('formats weight correctly (kg)', () => {
    const pokemon = { ...mockPokemon, weight: 100 }
    render(<AboutSection pokemon={pokemon} />)
    
    expect(screen.getByText(/10\.0 kg/i)).toBeInTheDocument()
  })

  it('formats height correctly (m)', () => {
    const pokemon = { ...mockPokemon, height: 10 }
    render(<AboutSection pokemon={pokemon} />)
    
    expect(screen.getByText(/1\.0 m/i)).toBeInTheDocument()
  })
})

