import { HttpService } from '@nestjs/axios';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { AxiosResponse } from 'axios';
import { of, throwError } from 'rxjs';
import { PokeApiClient } from './pokeapi.client';
import { HttpException, HttpStatus } from '@nestjs/common';

const createAxiosResponse = <T>(data: T, status = HttpStatus.OK): AxiosResponse<T> => ({
  data,
  status,
  statusText: 'OK',
  headers: {},
  config: {},
});

describe('PokeApiClient', () => {
  let client: PokeApiClient;
  let httpService: jest.Mocked<HttpService>;
  let cache: { get: jest.Mock; set: jest.Mock };

  beforeEach(() => {
    httpService = {
      get: jest.fn(),
    } as unknown as jest.Mocked<HttpService>;

    cache = {
      get: jest.fn(),
      set: jest.fn(),
    };

    client = new PokeApiClient(httpService, cache as any);
  });

  describe('getPokemonList', () => {
    it('returns cached data when available', async () => {
      const cached = { results: [{ name: 'pikachu' }] };
      cache.get.mockResolvedValue(cached);

      const result = await client.getPokemonList();

      expect(result).toEqual(cached);
      expect(cache.get).toHaveBeenCalledWith('pokemon:list:index');
      expect(httpService.get).not.toHaveBeenCalled();
    });

    it('fetches from API, caches result, and returns data when cache miss', async () => {
      cache.get.mockResolvedValue(null);
      const response = createAxiosResponse({ results: [{ name: 'bulbasaur' }] });
      httpService.get.mockReturnValue(of(response));

      const result = await client.getPokemonList();

      expect(result).toEqual(response.data);
      expect(httpService.get).toHaveBeenCalledWith('https://pokeapi.co/api/v2/pokemon', {
        params: {
          limit: 2000,
          offset: 0,
        },
      });
      expect(cache.set).toHaveBeenCalledWith(
        'pokemon:list:index',
        response.data,
        3600,
      );
    });

    it('translates HTTP 429 into Too Many Requests exception', async () => {
      cache.get.mockResolvedValue(null);
      const error429 = {
        response: {
          status: HttpStatus.TOO_MANY_REQUESTS,
          data: { message: 'Too many requests' },
        },
      };
      httpService.get.mockReturnValue(throwError(() => error429));

      await expect(client.getPokemonList()).rejects.toEqual(
        new HttpException('PokéAPI rate limit exceeded', HttpStatus.TOO_MANY_REQUESTS),
      );
    });
  });

  describe('getPokemonBase', () => {
    it('returns cached details if present', async () => {
      const cached = { id: 25, name: 'pikachu' };
      cache.get.mockResolvedValue(cached);

      const result = await client.getPokemonBase('pikachu');

      expect(cache.get).toHaveBeenCalledWith(
        'pokemon:details:https://pokeapi.co/api/v2/pokemon/pikachu',
      );
      expect(result).toEqual(cached);
      expect(httpService.get).not.toHaveBeenCalled();
    });

    it('fetches detailed data from API, caches it, and returns it when cache miss', async () => {
      cache.get.mockResolvedValue(null);
      const response = createAxiosResponse({ id: 1, name: 'bulbasaur' });
      httpService.get.mockReturnValue(of(response));

      const result = await client.getPokemonBase('1');

      expect(httpService.get).toHaveBeenCalledWith('https://pokeapi.co/api/v2/pokemon/1');
      expect(cache.set).toHaveBeenCalledWith(
        'pokemon:details:https://pokeapi.co/api/v2/pokemon/1',
        response.data,
        3600,
      );
      expect(result).toEqual(response.data);
    });

    it('propagates non-429 errors', async () => {
      cache.get.mockResolvedValue(null);
      const error = new Error('Network error');
      httpService.get.mockReturnValue(throwError(() => error));

      await expect(client.getPokemonBase('25')).rejects.toThrow('Network error');
    });
  });

  describe('getPokemonSpecies', () => {
    it('returns cached species data if available', async () => {
      const cached = { flavor_text_entries: [] };
      cache.get.mockResolvedValue(cached);

      const result = await client.getPokemonSpecies('1');

      expect(result).toEqual(cached);
      expect(httpService.get).not.toHaveBeenCalled();
    });

    it('fetches species data, caches it, and returns it when cache miss', async () => {
      cache.get.mockResolvedValue(null);
      const response = createAxiosResponse({ name: 'bulbasaur' });
      httpService.get.mockReturnValue(of(response));

      const result = await client.getPokemonSpecies('1');

      expect(httpService.get).toHaveBeenCalledWith('https://pokeapi.co/api/v2/pokemon-species/1');
      expect(cache.set).toHaveBeenCalledWith('pokemon:species:1', response.data, 3600);
      expect(result).toEqual(response.data);
    });

    it('translates HTTP 429 into Too Many Requests exception', async () => {
      cache.get.mockResolvedValue(null);
      const error429 = {
        response: {
          status: HttpStatus.TOO_MANY_REQUESTS,
        },
      };
      httpService.get.mockReturnValue(throwError(() => error429));

      await expect(client.getPokemonSpecies('2')).rejects.toEqual(
        new HttpException('PokéAPI rate limit exceeded', HttpStatus.TOO_MANY_REQUESTS),
      );
    });
  });
});

