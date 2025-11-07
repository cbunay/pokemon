import { http, HttpResponse } from 'msw'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export const handlers = [
  // Auth handlers
  http.post(`${API_URL}/auth/login`, async ({ request }) => {
    const body = await request.json() as { username: string; password: string }

    if (body.username === 'admin' && body.password === 'admin') {
      return HttpResponse.json({
        access_token: 'mock-jwt-token-12345',
      })
    }

    return HttpResponse.json(
      { message: 'Invalid credentials' },
      { status: 401 }
    )
  }),

  // Pokemon handlers
  http.get(`${API_URL}/pokemons`, async ({ request }) => {
    const url = new URL(request.url)
    const search = url.searchParams.get('search') || ''
    const sort = url.searchParams.get('sort') || 'number'
    const order = url.searchParams.get('order') || 'asc'
    const limit = parseInt(url.searchParams.get('limit') || '20')
    const offset = parseInt(url.searchParams.get('offset') || '0')

    const mockPokemons = [
      {
        id: 1,
        order: 1,
        name: 'Bulbasaur',
        image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png',
        types: ['grass', 'poison'],
        weight: 69,
        height: 7,
        abilities: ['overgrow', 'chlorophyll'],
        baseStats: [
          { name: 'hp', stat: 45 },
          { name: 'attack', stat: 49 },
          { name: 'defense', stat: 49 },
          { name: 'special-attack', stat: 65 },
          { name: 'special-defense', stat: 65 },
          { name: 'speed', stat: 45 },
        ],
        description: 'There is a plant seed on its back right from the day this Pokémon is born.',
      },
      {
        id: 4,
        order: 4,
        name: 'Charmander',
        image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/4.png',
        types: ['fire'],
        weight: 85,
        height: 6,
        abilities: ['blaze', 'solar-power'],
        baseStats: [
          { name: 'hp', stat: 39 },
          { name: 'attack', stat: 52 },
          { name: 'defense', stat: 43 },
          { name: 'special-attack', stat: 60 },
          { name: 'special-defense', stat: 50 },
          { name: 'speed', stat: 65 },
        ],
        description: 'It has a preference for hot things.',
      },
      {
        id: 7,
        order: 7,
        name: 'Squirtle',
        image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/7.png',
        types: ['water'],
        weight: 90,
        height: 5,
        abilities: ['torrent', 'rain-dish'],
        baseStats: [
          { name: 'hp', stat: 44 },
          { name: 'attack', stat: 48 },
          { name: 'defense', stat: 65 },
          { name: 'special-attack', stat: 50 },
          { name: 'special-defense', stat: 64 },
          { name: 'speed', stat: 43 },
        ],
        description: 'When it retracts its long neck into its shell, it squirts out water with vigorous force.',
      },
    ]

    let filtered = [...mockPokemons]

    if (search) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase())
      )
    }

    if (sort === 'name') {
      filtered.sort((a, b) => a.name.localeCompare(b.name))
    } else {
      filtered.sort((a, b) => a.order - b.order)
    }

    if (order === 'desc') {
      filtered.reverse()
    }

    const paginated = filtered.slice(offset, offset + limit)

    return HttpResponse.json({
      data: paginated,
      meta: {
        total: filtered.length,
        limit,
        offset,
      },
    })
  }),

  // Pokemon detail handler - match both absolute and relative URLs
  http.get(`${API_URL}/pokemons/:id`, async ({ params }) => {
    const { id } = params

    // Support both ID and name lookups
    const pokemonId = isNaN(Number(id)) ? 1 : parseInt(id as string)
    const pokemonName = isNaN(Number(id)) ? (id as string).toLowerCase() : 'bulbasaur'

    const mockPokemon = {
      id: pokemonId,
      order: pokemonId,
      name: pokemonName.charAt(0).toUpperCase() + pokemonName.slice(1),
      image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png',
      types: ['grass', 'poison'],
      weight: 69,
      height: 7,
      abilities: ['overgrow', 'chlorophyll'],
      baseStats: [
        { name: 'hp', stat: 45 },
        { name: 'attack', stat: 49 },
        { name: 'defense', stat: 49 },
        { name: 'special-attack', stat: 65 },
        { name: 'special-defense', stat: 65 },
        { name: 'speed', stat: 45 },
      ],
      description: 'There is a plant seed on its back right from the day this Pokémon is born.',
    }

    return HttpResponse.json(mockPokemon)
  }),

  // Handle relative URLs for testing (MSW needs this for browser environment)
  http.get('http://localhost:3000/pokemons/:id', async ({ params }) => {
    const { id } = params

    const pokemonId = isNaN(Number(id)) ? 1 : parseInt(id as string)
    const pokemonName = isNaN(Number(id)) ? (id as string).toLowerCase() : 'bulbasaur'

    const mockPokemon = {
      id: pokemonId,
      order: pokemonId,
      name: pokemonName.charAt(0).toUpperCase() + pokemonName.slice(1),
      image: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/1.png',
      types: ['grass', 'poison'],
      weight: 69,
      height: 7,
      abilities: ['overgrow', 'chlorophyll'],
      baseStats: [
        { name: 'hp', stat: 45 },
        { name: 'attack', stat: 49 },
        { name: 'defense', stat: 49 },
        { name: 'special-attack', stat: 65 },
        { name: 'special-defense', stat: 65 },
        { name: 'speed', stat: 45 },
      ],
      description: 'There is a plant seed on its back right from the day this Pokémon is born.',
    }

    return HttpResponse.json(mockPokemon)
  }),
]

