import type { Pokemon } from '@/types'
import { Link } from 'react-router'

interface PokemonCardProps {
  pokemon: Pokemon
}

export function PokemonCard({ pokemon }: PokemonCardProps) {
  const formatNumber = (num: number) => `#${String(num).padStart(3, '0')}`

  return (
    <Link
      to={`/pokemon/${pokemon.name.toLowerCase()}`}
      className="block bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow relative"
    >
      {/* Pokemon Number - Top Right */}
      <p className="absolute top-2 right-2 text-sm text-gray-400 font-medium z-10">
        {formatNumber(pokemon.id)}
      </p>

      {/* Pokemon Image - Centered */}
      <div className="pt-4  flex items-center justify-center">
        {pokemon.image ? (
          <img
            src={pokemon.image}
            alt={pokemon.name}
            className="w-24 h-24 object-contain"
          />
        ) : (
          <div className="w-32 h-32 bg-white/20 rounded flex items-center justify-center">
            <span className="text-white/60">No Image</span>
          </div>
        )}
      </div>

      {/* Pokemon Name - Centered Below Image */}
      <div className="px-4 pb-2 text-center">
        <h3 className="text-xs">{pokemon.name}</h3>
      </div>
    </Link>
  )
}

