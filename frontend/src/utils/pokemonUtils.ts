// Utility to get Pokemon type color
export function getTypeColor(type: string): string {
  const typeColors: Record<string, string> = {
    bug: '#A7B723',
    dark: '#75574C',
    dragon: '#7037FF',
    electric: '#F9CF30',
    fairy: '#E69EAC',
    fighting: '#C12239',
    fire: '#F57D31',
    flying: '#A891EC',
    ghost: '#70559B',
    normal: '#AAA67F',
    grass: '#74CB48',
    ground: '#DEC16B',
    ice: '#9AD6DF',
    poison: '#A43E9E',
    psychic: '#FB5584',
    rock: '#B69E31',
    steel: '#B7B9D0',
    water: '#6493EB',
  }
  return typeColors[type.toLowerCase()] || typeColors.normal
}

// Format weight from hectograms to kg
export function formatWeight(weight: number): string {
  return (weight / 10).toFixed(1)
}

// Format height from decimeters to meters
export function formatHeight(height: number): string {
  return (height / 10).toFixed(1)
}

// Format stat name for display
export function formatStatName(name: string): string {
  const statMap: Record<string, string> = {
    'hp': 'HP',
    'attack': 'ATK',
    'defense': 'DEF',
    'special-attack': 'SATK',
    'special-defense': 'SDEF',
    'speed': 'SPD',
  }
  return statMap[name.toLowerCase()] || name.toUpperCase()
}

// Calculate stat percentage (max stat is typically 255)
export function getStatPercentage(stat: number, max: number = 255): number {
  return Math.min((stat / max) * 100, 100)
}

