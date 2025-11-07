import { useQuery, useInfiniteQuery, useQueryClient } from '@tanstack/react-query'
import { pokemonAPI } from './api/pokemon.api'
import type { GetPokemonsQuery } from '@/types'

const STALE_TIME = 10 * 60 * 1000 // 10 minutes
const GC_TIME = 60 * 60 * 1000 // 1 hour

// Query keys
export const pokemonKeys = {
  all: ['pokemons'] as const,
  lists: () => [...pokemonKeys.all, 'list'] as const,
  list: (query: GetPokemonsQuery) => [...pokemonKeys.lists(), query] as const,
  infinite: (query: Omit<GetPokemonsQuery, 'offset'>) => [...pokemonKeys.all, 'infinite', query] as const,
  details: () => [...pokemonKeys.all, 'detail'] as const,
  detail: (id: string) => [...pokemonKeys.details(), id] as const,
}

// Queries
export const usePokemons = (query: GetPokemonsQuery = {}) => {
  return useQuery({
    queryKey: pokemonKeys.list(query),
    queryFn: () => pokemonAPI.getAll(query).then(response => response.data),
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  })
}

export const usePokemonsInfinite = (query: Omit<GetPokemonsQuery, 'offset'> = {}) => {
  return useInfiniteQuery({
    queryKey: pokemonKeys.infinite(query),
    queryFn: ({ pageParam = 0 }) =>
      pokemonAPI.getAll({ ...query, offset: pageParam }).then(response => response.data),
    getNextPageParam: (lastPage, allPages) => {
      const nextOffset = allPages.reduce((acc, page) => acc + page.data.length, 0)
      return nextOffset < lastPage.meta.total ? nextOffset : undefined
    },
    initialPageParam: 0,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
    structuralSharing: true,
  })
}

/**
 * Hook to fetch a single Pokemon by ID or name.
 * This hook normalizes cache keys by syncing data between ID-based and name-based keys.
 * This ensures that /pokemon/1 and /pokemon/bulbasaur share the same cached data.
 */
export const usePokemon = (identifier: string) => {
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: pokemonKeys.detail(identifier),
    queryFn: async () => {
      const response = await pokemonAPI.getById(identifier)
      const pokemon = response.data

      // Normalize cache: sync data to both ID and name keys
      // This ensures that accessing by ID or name uses the same cached data
      const idKey = pokemonKeys.detail(String(pokemon.id))
      const nameKey = pokemonKeys.detail(pokemon.name.toLowerCase())

      // Set cache for both keys to ensure consistency
      queryClient.setQueryData(idKey, pokemon)
      queryClient.setQueryData(nameKey, pokemon)

      return pokemon
    },
    enabled: !!identifier,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
    structuralSharing: true,
  })
}

