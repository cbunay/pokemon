import { formatWeight, formatHeight, getTypeColor } from '@/utils/pokemonUtils'
import type { Pokemon } from '@/types'
import weightIcon from '@/assets/icons/weight.svg'
import straightenIcon from '@/assets/icons/straighten.svg'

interface AboutSectionProps {
  pokemon: Pokemon
}

export function AboutSection({ pokemon }: AboutSectionProps) {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-center" style={{ color: getTypeColor(pokemon.types[0]) }}>About</h2>
      {/* Weight, Height, Abilities */}
      <div className="grid grid-cols-3 gap-4 border-b border-gray-200 pb-4 items-end">
        <div className="text-center border-r border-gray-200">
          <div className="flex items-center justify-center mb-2">
            <img src={weightIcon} alt="" className="h-5 w-5" />
            <p className="text-lg ">
              {formatWeight(pokemon.weight)} kg
            </p>
          </div>
          <p className="text-sm text-gray-500">Weight</p>
        </div>

        <div className="text-center border-r border-gray-200">
          <div className="flex items-center justify-center mb-2 gap-2">
            <img src={straightenIcon} alt="" className="h-5 w-5" />
            <p className="text-lg">
              {formatHeight(pokemon.height)} m
            </p>
          </div>
          <p className="text-sm text-gray-500">Height</p>
        </div>

        <div className="text-center">
          <p className="text-lg text-gray-900 mb-2">
            {pokemon.abilities.map((ability) => (
              <span key={ability} className="block capitalize">
                {ability}
              </span>
            ))}
          </p>
          <p className="text-sm text-gray-500">Abilities</p>
        </div>
      </div>

      {/* Description */}
      {pokemon.description && (
        <div className="pt-4">
          <p className="text-gray-700 leading-relaxed">{pokemon.description}</p>
        </div>
      )}
    </div>
  )
}

