import { useState, useEffect, useRef, useMemo } from 'react'
import { useNavigate } from 'react-router'
import { usePokemonsInfinite } from '@/services/usePokemonApi'
import { useAuthStore } from '@/stores/authStore'
import { PokemonCard } from '../components/PokemonCard'
import { SortMenu } from '../components/SortMenu'
import pokeballIcon from '@/assets/icons/pokeball.svg'
import searchIcon from '@/assets/icons/search.svg'
import sortIcon from '@/assets/icons/sort.svg'
import numberIcon from '@/assets/icons/tag.svg'
import nameIcon from '@/assets/icons/text_format.svg'
import type { SortOption } from '@/types'

export function HomePage() {
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [sort, setSort] = useState<SortOption>('number')
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false)
  const loadMoreRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const { logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
    }, 450)

    return () => clearTimeout(timer)
  }, [search])

  // Normalize search based on sort type
  const normalizedSearch = useMemo(() => {
    if (!debouncedSearch) return ''

    if (sort === 'number') {
      // Remove # prefix if present and extract number
      const numericValue = debouncedSearch.replace(/^#/, '').trim()
      return numericValue
    }

    return debouncedSearch
  }, [debouncedSearch, sort])

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = usePokemonsInfinite({
    search: normalizedSearch,
    sort,
    order: 'asc',
    limit: 20,
  })

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage()
        }
      },
      { threshold: 0.1 }
    )

    const currentRef = loadMoreRef.current
    if (currentRef) {
      observer.observe(currentRef)
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef)
      }
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  const allPokemons = data?.pages.flatMap((page) => page.data) || []

  return (
    <div className="min-h-screen bg-white" style={{ border: '2px solid #DC0A2D' }}>
      {/* Header with Pokeball, Title, Search and Sort */}
      <header className="bg-primary text-white">
        <div className="max-w-7xl mx-auto px-4 py-4">
          {/* Pokeball Icon, Title and Logout */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <img src={pokeballIcon} alt="" className="w-8 h-8 mr-2 invert brightness-0" />
              <h1 className="text-xl font-bold">Pokédex</h1>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors text-sm font-medium"
              aria-label="Logout"
            >
              Logout
            </button>
          </div>

          {/* Search Bar and Sort Button */}
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <img src={searchIcon} alt="" className="h-5 w-5 opacity-50" />
              </div>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search"
                className="w-full pl-10 pr-4 py-2 bg-white text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-white/50"
              />
            </div>
            <button
              onClick={() => setIsSortMenuOpen(true)}
              className="w-10 h-10 bg-primary rounded-full flex items-center justify-center hover:opacity-90 transition-opacity border-2 border-white"
              aria-label="Sort"
            >
              <img src={sort === 'number' ? numberIcon : nameIcon} alt="" className="h-5 w-5 invert brightness-0" />
            </button>
          </div>
        </div>
      </header>

      {/* Pokemon Grid */}
      <main className="max-w-7xl mx-auto px-4 py-8 bg-white">
        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <div className="text-gray-500">Loading...</div>
          </div>
        ) : allPokemons.length === 0 ? (
          <div className="flex justify-center items-center py-20">
            <div className="text-gray-500">No Pokemon found</div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-4">
              {allPokemons.map((pokemon) => (
                <PokemonCard key={pokemon.id} pokemon={pokemon} />
              ))}
            </div>

            {/* Infinite scroll trigger */}
            <div ref={loadMoreRef} className="h-10 flex justify-center items-center py-4">
              {isFetchingNextPage && (
                <div className="text-gray-500">Loading more...</div>
              )}
            </div>
          </>
        )}
      </main>

      {/* Sort Menu */}
      <SortMenu
        sort={sort}
        order="asc"
        onSortChange={(newSort) => {
          setSort(newSort)
          setIsSortMenuOpen(false)
        }}
        isOpen={isSortMenuOpen}
        onClose={() => setIsSortMenuOpen(false)}
      />
    </div>
  )
}
