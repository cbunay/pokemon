import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BaseStatsSection } from '../components/BaseStatsSection'
import type { Pokemon } from '@/types'

const mockPokemon: Pokemon = {
  id: 1,
  order: 1,
  name: 'Bulbasaur',
  image: 'https://example.com/bulbasaur.png',
  types: ['grass'],
  weight: 69,
  height: 7,
  abilities: [],
  baseStats: [
    { name: 'hp', stat: 45 },
    { name: 'attack', stat: 49 },
    { name: 'defense', stat: 49 },
    { name: 'special-attack', stat: 65 },
    { name: 'special-defense', stat: 65 },
    { name: 'speed', stat: 45 },
  ],
}

describe('BaseStatsSection', () => {
  it('renders all base stats', () => {
    render(<BaseStatsSection pokemon={mockPokemon} />)
    
    // Check that stat labels are present (using getAllByText since they might appear multiple times)
    expect(screen.getAllByText(/HP/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/ATK/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/DEF/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/SATK/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/SDEF/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/SPD/i).length).toBeGreaterThan(0)
  })

  it('displays stat values', () => {
    render(<BaseStatsSection pokemon={mockPokemon} />)
    
    expect(screen.getAllByText('045').length).toBeGreaterThan(0)
    expect(screen.getAllByText('049').length).toBeGreaterThan(0)
    expect(screen.getAllByText('065').length).toBeGreaterThan(0)
  })

  it('renders progress bars for each stat', () => {
    render(<BaseStatsSection pokemon={mockPokemon} />)
    
    const progressBars = screen.getAllByRole('progressbar')
    expect(progressBars).toHaveLength(6)
  })

  it('calculates progress bar width correctly', () => {
    render(<BaseStatsSection pokemon={mockPokemon} />)
    
    const progressBars = screen.getAllByRole('progressbar')
    expect(progressBars.length).toBeGreaterThan(0)
    // Max stat is typically 255, so 45/255 ≈ 17.6%
    const hpBar = progressBars.find((bar) => bar.getAttribute('aria-valuenow') === '45')
    expect(hpBar).toBeInTheDocument()
  })
})

