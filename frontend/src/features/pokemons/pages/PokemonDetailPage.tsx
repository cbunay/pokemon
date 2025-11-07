import arrowBackIcon from '@/assets/icons/arrow_back.svg'
import chevronLeftIcon from '@/assets/icons/chevron_left.svg'
import chevronRightIcon from '@/assets/icons/chevron_right.svg'
import { usePokemon } from '@/services/usePokemonApi'
import { getTypeColor } from '@/utils/pokemonUtils'
import { Link, useNavigate, useParams } from 'react-router'
import { AboutSection } from '../components/AboutSection'
import { BaseStatsSection } from '../components/BaseStatsSection'

export default function PokemonDetailPage() {
  const { name } = useParams<{ name: string }>()
  const { data: pokemon, isLoading, error } = usePokemon(name || '')
  const navigate = useNavigate()

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    )
  }

  if (error || !pokemon) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-red-500">Pokemon not found</div>
      </div>
    )
  }

  const primaryType = pokemon.types[0] || 'normal'
  const primaryTypeColor = getTypeColor(primaryType)
  const formatNumber = (num: number) => `#${String(num).padStart(3, '0')}`

  // Navigation helpers
  const handlePrevious = () => {
    if (pokemon.id > 1) {
      navigate(`/pokemon/${pokemon.id - 1}`)
    }
  }

  const handleNext = () => {
    navigate(`/pokemon/${pokemon.id + 1}`)
  }

  return (
    <div className="min-h-screen p-1" style={{ backgroundColor: primaryTypeColor }}>
      <div className="max-w-2xl mx-auto">
        {/* Header with Pokemon name and number */}
        {/* Back button */}
        <nav className="flex items-center text-white p-5 gap-4">
          <Link
            to="/"
            aria-label="Back to Pokemon list"
          >
            <img src={arrowBackIcon} alt="" className="h-8 w-8 invert brightness-0" />
          </Link>
          <h1 className="text-3xl font-bold capitalize">{pokemon.name}</h1>
          <p className="text-xl flex-1 text-right">{formatNumber(pokemon.id)}</p>
        </nav>

        {/* Pokemon Image with Navigation Arrows */}
        <header className={`text-white flex relative items-center justify-center`}>

          {/* Left Navigation Arrow */}
          {pokemon.id > 1 && (
            <button
              onClick={handlePrevious}
              className="absolute left-0 p-4 rounded-full hover:bg-white/20 transition-colors z-10"
              aria-label="Previous Pokemon"
            >
              <img src={chevronLeftIcon} alt="" className="h-8 w-8 invert" />
            </button>
          )}

          {/* Pokemon Image */}
          {pokemon.image ? (
            <img
              src={pokemon.image}
              alt={pokemon.name}
              className="w-48 h-48 object-contain mx-auto"
            />
          ) : (
            <div className="w-48 h-48 bg-white/20 rounded-full flex items-center justify-center">
              <span className="text-white/60">No Image</span>
            </div>
          )}

          {/* Right Navigation Arrow */}
          <button
            onClick={handleNext}
            className="absolute right-0 p-4 rounded-full hover:bg-white/20 transition-colors z-10"
            aria-label="Next Pokemon"
          >
            <img src={chevronRightIcon} alt="" className="h-8 w-8 invert" />
          </button>
        </header>

        {/* Content Card */}
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-3xl shadow-lg -mt-12 pt-12 px-6 pb-6">
            {/* Type Badge - Centered below image */}
            <div className="flex justify-center mb-6 gap-4">
              {pokemon.types.map((type) => (
                <span
                  key={type}
                  className="px-5 py-1 rounded-full text-sm font-bold text-white capitalize"
                  style={{ backgroundColor: getTypeColor(type) }}
                >
                  {type}
                </span>
              ))}
            </div>

            {/* About Section */}
            <div className="mb-8">
              <AboutSection pokemon={pokemon} />
            </div>

            {/* Base Stats Section */}
            <div>
              <BaseStatsSection pokemon={pokemon} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
