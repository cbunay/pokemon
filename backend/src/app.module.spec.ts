import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { HttpService } from '@nestjs/axios';
import { Test } from '@nestjs/testing';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { PokeApiClient } from './pokemons/infrastructure/pokeapi.client';

const createModule = () =>
  Test.createTestingModule({
    imports: [AppModule],
  })
    .overrideProvider(PokeApiClient)
    .useValue({
      getPokemonList: jest.fn(),
      getPokemonBase: jest.fn(),
      getPokemonSpecies: jest.fn(),
    })
    .compile();

describe('AppModule', () => {
  it('provides ConfigService, HttpModule, and cache manager', async () => {
    const moduleRef = await createModule();

    expect(moduleRef.get(ConfigService)).toBeInstanceOf(ConfigService);
    expect(moduleRef.get(CACHE_MANAGER)).toBeDefined();
    expect(moduleRef.get(HttpService)).toBeInstanceOf(HttpService);
  });

  it('reuses shared modules across the application as singletons', async () => {
    const moduleRef = await createModule();

    const configServiceFirst = moduleRef.get(ConfigService);
    const configServiceSecond = moduleRef.get(ConfigService);

    expect(configServiceFirst).toBe(configServiceSecond);
  });
});

