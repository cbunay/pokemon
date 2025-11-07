import { axiosInstance } from './config/axiosInstance'
import type { Pokemon, PokemonListResponse, GetPokemonsQuery } from '@/types'

const BASE_URL = '/pokemons'

export const pokemonAPI = {
  getAll: (query: GetPokemonsQuery = {}) =>
    axiosInstance.get<PokemonListResponse>(BASE_URL, { params: query }),
  getById: (id: string) => axiosInstance.get<Pokemon>(`${BASE_URL}/${id}`),
}

