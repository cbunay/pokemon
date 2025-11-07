import { Test } from '@nestjs/testing';
import { PokeApiClient } from './infrastructure/pokeapi.client';
import { PokemonsService } from './pokemons.service';
import { GetPokemonsQueryDto } from './dto/get-pokemons-query.dto';

const createQuery = (overrides: Partial<GetPokemonsQueryDto> = {}): GetPokemonsQueryDto => ({
  limit: 20,
  offset: 0,
  search: '',
  sort: 'number',
  order: 'asc',
  ...overrides,
});

describe('PokemonsService', () => {
  let service: PokemonsService;
  let client: jest.Mocked<PokeApiClient>;

  const allPokemon = {
    results: [
      { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' },
      { name: 'ivysaur', url: 'https://pokeapi.co/api/v2/pokemon/2/' },
      { name: 'venusaur', url: 'https://pokeapi.co/api/v2/pokemon/3/' },
      { name: 'pikachu', url: 'https://pokeapi.co/api/v2/pokemon/25/' },
    ],
  };

  const createDetail = (id: number, name: string) => ({
    id,
    order: id + 10,
    name,
    sprites: {
      other: {
        'official-artwork': {
          front_default: `https://img/${id}.png`,
        },
        dream_world: {
          front_default: `https://dream/${id}.svg`,
        },
      },
      front_default: `https://default/${id}.png`,
    },
    types: [
      {
        slot: 1,
        type: { name: 'grass' },
      },
      {
        slot: 2,
        type: { name: 'poison' },
      },
    ],
    abilities: [
      {
        slot: 1,
        ability: { name: 'overgrow' },
      },
      {
        slot: 2,
        ability: { name: 'chlorophyll' },
      },
    ],
    stats: [
      {
        base_stat: 45 + id,
        stat: { name: 'hp' },
      },
      {
        base_stat: 49 + id,
        stat: { name: 'attack' },
      },
    ],
    weight: id * 2,
    height: id,
  });

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        PokemonsService,
        {
          provide: PokeApiClient,
          useValue: {
            getPokemonList: jest.fn(),
            getPokemonBase: jest.fn(),
            getPokemonSpecies: jest.fn(),
          },
        },
      ],
    }).compile();

    service = moduleRef.get(PokemonsService);
    client = moduleRef.get(PokeApiClient);
    client.getPokemonList.mockResolvedValue(allPokemon);
    const extractNumericId = (reference: string) => {
      const match = reference.replace(/\/+$/, '').match(/(\d+)$/);
      return match ? Number(match[1]) : Number(reference);
    };

    client.getPokemonBase.mockImplementation(async (reference: string) => {
      const numericId = extractNumericId(reference);
      const lookup: Record<number, any> = {
        1: createDetail(1, 'bulbasaur'),
        2: createDetail(2, 'ivysaur'),
        3: createDetail(3, 'venusaur'),
        25: createDetail(25, 'pikachu'),
      };
      return lookup[numericId];
    });
  });

  describe('findAll', () => {
    it('returns paginated pokemon summaries with defaults applied', async () => {
      const result = await service.findAll(createQuery());

      expect(client.getPokemonList).toHaveBeenCalledWith();
      expect(client.getPokemonBase).toHaveBeenCalledTimes(4);
      expect(client.getPokemonBase).toHaveBeenCalledWith(
        'https://pokeapi.co/api/v2/pokemon/1',
      );
      expect(result.meta).toEqual({ total: 4, limit: 20, offset: 0 });
      expect(result.data).toEqual([
        expect.objectContaining({
          id: 1,
          name: 'Bulbasaur',
          image: 'https://img/1.png',
          description: null,
        }),
        expect.objectContaining({ id: 2, name: 'Ivysaur' }),
        expect.objectContaining({ id: 3, name: 'Venusaur' }),
        expect.objectContaining({ id: 25, name: 'Pikachu' }),
      ]);
    });

    it('filters by case-insensitive name search', async () => {
      const result = await service.findAll(createQuery({ search: 'SAUR' }));

      expect(result.data.map((pokemon) => pokemon.name)).toEqual([
        'Bulbasaur',
        'Ivysaur',
        'Venusaur',
      ]);
      expect(result.meta.total).toBe(3);
    });

    it('sorts by number descending and applies pagination', async () => {
      const result = await service.findAll(
        createQuery({ sort: 'number', order: 'desc', limit: 2, offset: 1 }),
      );

      expect(result.data.map((pokemon) => pokemon.id)).toEqual([3, 2]);
      expect(result.meta).toEqual({ total: 4, limit: 2, offset: 1 });
    });

    it('sorts by name alphabetically when requested', async () => {
      const result = await service.findAll(createQuery({ sort: 'name', order: 'asc' }));

      expect(result.data.map((pokemon) => pokemon.name)).toEqual([
        'Bulbasaur',
        'Ivysaur',
        'Pikachu',
        'Venusaur',
      ]);
    });

    it('provides fallbacks for missing artwork and filters empty values', async () => {
      client.getPokemonList.mockResolvedValueOnce({
        results: [{ name: 'missingno', url: 'https://pokeapi.co/api/v2/pokemon/1000/' }],
      });
      client.getPokemonBase.mockResolvedValueOnce({
        id: 1000,
        order: 1005,
        name: '',
        sprites: {
          front_default: 'https://default/1000.png',
        },
        types: [{ type: { name: '' } }],
        abilities: [{ ability: { name: '' } }],
        stats: [{ base_stat: 10, stat: { name: '' } }],
        weight: 10,
        height: 5,
      });

      const result = await service.findAll(createQuery({ limit: 1, offset: 0 }));

      expect(result.data).toEqual([
        {
          id: 1000,
          order: 1005,
          name: '',
          image: 'https://default/1000.png',
          types: [],
          weight: 10,
          height: 5,
          abilities: [],
          baseStats: [{ name: '', stat: 10 }],
          description: null,
        },
      ]);
    });
  });

  describe('findOne', () => {
    it('returns detailed pokemon data from client', async () => {
      const detail = createDetail(25, 'pikachu');
      const species = {
        flavor_text_entries: [
          { flavor_text: 'There is a seed\n', language: { name: 'en' } },
        ],
      };
      client.getPokemonBase.mockResolvedValueOnce(detail);
      client.getPokemonSpecies.mockResolvedValueOnce(species);

      await expect(service.findOne('25')).resolves.toEqual(
        expect.objectContaining({
          id: 25,
          name: 'Pikachu',
          description: 'There is a seed',
        }),
      );
      expect(client.getPokemonBase).toHaveBeenCalledWith('25');
      expect(client.getPokemonSpecies).toHaveBeenCalledWith('25');
    });

    it('returns null description when no english flavor text found', async () => {
      client.getPokemonBase.mockResolvedValueOnce({
        id: 7,
        order: 10,
        name: '',
        sprites: {},
        types: [],
        abilities: [],
        stats: [],
        weight: 1,
        height: 1,
      });
      client.getPokemonSpecies.mockResolvedValueOnce({
        flavor_text_entries: [{ flavor_text: 'Texto', language: { name: 'es' } }],
      });

      const result = await service.findOne('7');

      expect(result.description).toBeNull();
      expect(result.name).toBe('');
    });
  });
});

