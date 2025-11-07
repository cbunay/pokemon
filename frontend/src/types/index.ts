// API Types
export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  access_token: string
}

export interface PokemonBaseStat {
  name: string
  stat: number
}

export interface Pokemon {
  id: number
  order: number
  name: string
  image: string | null
  types: string[]
  weight: number
  height: number
  abilities: string[]
  baseStats: PokemonBaseStat[]
  description?: string | null
}

export interface PokemonListResponse {
  data: Pokemon[]
  meta: {
    total: number
    limit: number
    offset: number
  }
}

export interface GetPokemonsQuery {
  limit?: number
  offset?: number
  search?: string
  sort?: 'name' | 'number'
  order?: 'asc' | 'desc'
}

// UI Types
export type SortOption = 'name' | 'number'
export type OrderOption = 'asc' | 'desc'

