import { formatStatName, getStatPercentage, getTypeColor } from '@/utils/pokemonUtils'
import type { Pokemon } from '@/types'

interface BaseStatsSectionProps {
  pokemon: Pokemon
}

export function BaseStatsSection({ pokemon }: BaseStatsSectionProps) {
  const maxStat = 255

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-center" style={{ color: getTypeColor(pokemon.types[0]) }}>Base Stats</h2>

      <div className="space-y-3">
        {pokemon.baseStats.map((baseStat) => {
          const percentage = getStatPercentage(baseStat.stat, maxStat)
          const statName = formatStatName(baseStat.name)

          return (
            <div key={baseStat.name} className="flex items-center gap-4">
              <div className="w-16 text-sm font-bold" style={{ color: getTypeColor(pokemon.types[0]) }}>
                {statName}
              </div>
              <div className="w-12 text-sm font-medium text-gray-900" >
                {String(baseStat.stat).padStart(3, '0')}
              </div>
              <div className="flex-1">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="h-2 rounded-full transition-all"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: getTypeColor(pokemon.types[0])
                    }}
                    role="progressbar"
                    aria-valuenow={baseStat.stat}
                    aria-valuemin={0}
                    aria-valuemax={maxStat}
                  />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

