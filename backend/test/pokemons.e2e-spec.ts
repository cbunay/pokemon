import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/main';
import { PokeApiClient } from '../src/pokemons/infrastructure/pokeapi.client';

describe('Pokemons (e2e)', () => {
  let app: INestApplication;
  const pokeApiClientMock = {
    getPokemonList: jest.fn(),
    getPokemonBase: jest.fn(),
    getPokemonSpecies: jest.fn(),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PokeApiClient)
      .useValue(pokeApiClientMock)
      .compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  const authenticate = async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ username: 'admin', password: 'admin' })
      .expect(200);

    return response.body.access_token as string;
  };

  it('rejects requests without bearer token', async () => {
    await request(app.getHttpServer()).get('/pokemons').expect(401);
  });

  it('returns paginated and filtered pokemon list when authorized', async () => {
    pokeApiClientMock.getPokemonList.mockResolvedValue({
      results: [
        { name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon/1/' },
        { name: 'ivysaur', url: 'https://pokeapi.co/api/v2/pokemon/2/' },
        { name: 'pikachu', url: 'https://pokeapi.co/api/v2/pokemon/25/' },
      ],
    });
    pokeApiClientMock.getPokemonBase.mockResolvedValue({
      id: 25,
      order: 30,
      name: 'pikachu',
      sprites: {
        other: {
          'official-artwork': {
            front_default: 'https://img/25.png',
          },
        },
      },
      types: [{ type: { name: 'electric' } }],
      abilities: [{ ability: { name: 'static' } }],
      stats: [{ base_stat: 55, stat: { name: 'attack' } }],
      weight: 60,
      height: 4,
    });

    const token = await authenticate();

    const response = await request(app.getHttpServer())
      .get('/pokemons?limit=1&offset=0&search=pi&sort=name&order=asc')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(pokeApiClientMock.getPokemonList).toHaveBeenCalledWith();
    expect(pokeApiClientMock.getPokemonBase).toHaveBeenCalledWith(
      'https://pokeapi.co/api/v2/pokemon/25',
    );

    expect(response.body).toEqual({
      data: [
        {
          id: 25,
          order: 30,
          name: 'Pikachu',
          image: 'https://img/25.png',
          types: ['electric'],
          weight: 60,
          height: 4,
          abilities: ['static'],
          baseStats: [{ name: 'attack', stat: 55 }],
          description: null,
        },
      ],
      meta: { total: 1, limit: 1, offset: 0 },
    });
  });

  it('returns detailed pokemon data when authorized', async () => {
    pokeApiClientMock.getPokemonBase.mockResolvedValue({
      id: 25,
      order: 30,
      name: 'pikachu',
      sprites: {},
      types: [],
      abilities: [],
      stats: [],
      weight: 60,
      height: 4,
    });
    pokeApiClientMock.getPokemonSpecies.mockResolvedValue({
      flavor_text_entries: [
        {
          flavor_text: 'Shocks foes\nwith electricity.',
          language: { name: 'en' },
        },
      ],
    });

    const token = await authenticate();

    const response = await request(app.getHttpServer())
      .get('/pokemons/25')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(pokeApiClientMock.getPokemonBase).toHaveBeenCalledWith('25');
    expect(pokeApiClientMock.getPokemonSpecies).toHaveBeenCalledWith('25');
    expect(response.body).toEqual(
      expect.objectContaining({
        id: 25,
        name: 'Pikachu',
        description: 'Shocks foes with electricity.',
      }),
    );
  });
});

