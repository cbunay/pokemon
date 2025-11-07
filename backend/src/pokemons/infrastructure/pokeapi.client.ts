import { HttpService } from '@nestjs/axios';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { AxiosError } from 'axios';
import type { Cache } from 'cache-manager';
import { firstValueFrom } from 'rxjs';
import { PokeApiListResponseDto } from '../dto/poke-api-list-response-dto';

const POKEMON_BASE_URL = 'https://pokeapi.co/api/v2/pokemon';
const POKEMON_SPECIES_URL = 'https://pokeapi.co/api/v2/pokemon-species';
const CACHE_TTL_SECONDS = 3600;
const POKEMON_INDEX_CACHE_KEY = 'pokemon:list:index';
const cacheKeyFromUrl = (url: string) => `pokemon:details:${url}`;

@Injectable()
export class PokeApiClient {
  constructor(
    private readonly httpService: HttpService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) { }

  async getPokemonList() {
    const cached = await this.cacheManager.get<PokeApiListResponseDto>(POKEMON_INDEX_CACHE_KEY);
    if (cached) {
      return cached;
    }

    try {
      const response = await firstValueFrom(
        this.httpService.get<PokeApiListResponseDto>(POKEMON_BASE_URL, {
          params: {
            limit: 2000,
            offset: 0,
          },
        }),
      );

      await this.cacheManager.set(POKEMON_INDEX_CACHE_KEY, response.data, CACHE_TTL_SECONDS);
      return response.data;
    } catch (error) {
      this.handleAxiosError(error as AxiosError);
    }
  }

  async getPokemonBase(urlOrId: string) {
    const url = this.resolvePokemonUrl(urlOrId);
    const cacheKey = cacheKeyFromUrl(url);
    const cached = await this.cacheManager.get(cacheKey);

    if (cached) {
      return cached;
    }

    try {
      const response = await firstValueFrom(this.httpService.get(url));
      await this.cacheManager.set(cacheKey, response.data, CACHE_TTL_SECONDS);
      return response.data;
    } catch (error) {
      this.handleAxiosError(error as AxiosError);
    }
  }

  async getPokemonSpecies(id: string) {
    const cacheKey = `pokemon:species:${id}`;
    const cached = await this.cacheManager.get(cacheKey);

    if (cached) {
      return cached;
    }

    try {
      const response = await firstValueFrom(this.httpService.get(`${POKEMON_SPECIES_URL}/${id}`));
      await this.cacheManager.set(cacheKey, response.data, CACHE_TTL_SECONDS);
      return response.data;
    } catch (error) {
      this.handleAxiosError(error as AxiosError);
    }
  }

  private resolvePokemonUrl(urlOrId: string) {
    if (urlOrId.startsWith('http://') || urlOrId.startsWith('https://')) {
      return urlOrId.replace(/\/+$/, '');
    }

    return `${POKEMON_BASE_URL}/${urlOrId}`.replace(/\/+$/, '');
  }

  private handleAxiosError(error: AxiosError) {
    const status = error.response?.status;

    if (status === HttpStatus.TOO_MANY_REQUESTS) {
      throw new HttpException('PokéAPI rate limit exceeded', HttpStatus.TOO_MANY_REQUESTS);
    }

    throw error;
  }
}

