import { Injectable } from '@nestjs/common';
import { PokeApiClient } from './infrastructure/pokeapi.client';
import { GetPokemonsQueryDto } from './dto/get-pokemons-query.dto';
import { PokemonSummaryEntity } from './entities/pokemon-summary.entity';
import { PokemonEntity, PokemonBaseStatEntity } from './entities/pokemon.entity';

@Injectable()
export class PokemonsService {
  constructor(private readonly pokeApiClient: PokeApiClient) { }

  async findAll(query: GetPokemonsQueryDto) {
    const params = this.withDefaults(query);
    const index = await this.pokeApiClient.getPokemonList();
    const summaries = (index?.results ?? []).map((pokemon, indexPosition) =>
      this.toSummary(pokemon, indexPosition),
    );

    const filtered = this.applySearch(summaries, params.search, params.sort);
    const sorted = this.applySorting(filtered, params.sort, params.order);

    const { offset, limit } = params;
    const paginated = sorted.slice(offset, offset + limit);

    const detailed = await Promise.all(
      paginated.map((summary) => this.pokeApiClient.getPokemonBase(summary.url)),
    );

    const mapped = detailed.map((detail) => this.toPokemonEntity(detail));

    return {
      data: mapped,
      meta: {
        total: filtered.length,
        limit,
        offset,
      },
    };
  }

  async findOne(id: string) {
    const [detail, species] = await Promise.all([
      this.pokeApiClient.getPokemonBase(id),
      this.pokeApiClient.getPokemonSpecies(id),
    ]);

    const description = this.extractDescription(species);
    return this.toPokemonEntity(detail, description);
  }

  private withDefaults(query: GetPokemonsQueryDto) {
    return {
      limit: query.limit ?? 20,
      offset: query.offset ?? 0,
      search: query.search ?? '',
      sort: query.sort ?? 'number',
      order: query.order ?? 'asc',
    } as Required<GetPokemonsQueryDto>;
  }

  private toSummary(pokemon: { name: string; url: string }, index: number) {
    return new PokemonSummaryEntity({
      name: pokemon.name,
      url: pokemon.url.replace(/\/+$/, ''),
      index,
    });
  }

  private applySearch(pokemons: PokemonSummaryEntity[], search: string, sort: 'name' | 'number') {
    const term = search.trim().toLowerCase();
    if (!term) {
      return pokemons;
    }

    // If sorting by number and search is numeric, search by Pokemon ID
    if (sort === 'number') {
      // Remove # prefix if present and extract number
      const numericSearch = term.replace(/^#/, '');
      const searchNumber = parseInt(numericSearch, 10);
      if (!isNaN(searchNumber) && searchNumber > 0) {
        return pokemons.filter((pokemon) => {
          // Extract ID from URL (format: https://pokeapi.co/api/v2/pokemon/{id}/)
          const idMatch = pokemon.url.match(/\/(\d+)\/?$/);
          const pokemonId = idMatch ? parseInt(idMatch[1], 10) : null;
          return pokemonId === searchNumber;
        });
      }
    }

    // Default: search by name
    return pokemons.filter((pokemon) => pokemon.name.toLowerCase().includes(term));
  }

  private applySorting(
    pokemons: PokemonSummaryEntity[],
    sort: 'name' | 'number',
    order: 'asc' | 'desc',
  ) {
    const sorted = [...pokemons].sort((a, b) => {
      if (sort === 'name') {
        return a.name.localeCompare(b.name);
      }

      return a.index - b.index;
    });

    return order === 'desc' ? sorted.reverse() : sorted;
  }

  private toPokemonEntity(detail: any, description: string | null = null) {
    return new PokemonEntity({
      id: detail.id,
      order: detail.order,
      name: this.capitalize(detail.name),
      image: this.extractImage(detail),
      types: (detail.types ?? []).map((entry: any) => entry.type?.name ?? '').filter(Boolean),
      weight: detail.weight,
      height: detail.height,
      abilities: (detail.abilities ?? []).map((entry: any) => entry.ability?.name ?? '').filter(Boolean),
      baseStats: (detail.stats ?? []).map(
        (stat: any) =>
          new PokemonBaseStatEntity({
            name: stat.stat?.name ?? '',
            stat: stat.base_stat ?? 0,
          }),
      ),
      description,
    });
  }

  private extractImage(detail: any) {
    return (
      detail?.sprites?.other?.['official-artwork']?.front_default ??
      detail?.sprites?.other?.dream_world?.front_default ??
      detail?.sprites?.front_default ??
      null
    );
  }

  private capitalize(value: string) {
    if (!value) {
      return value;
    }

    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  private extractDescription(species: any): string | null {
    const entries = species?.flavor_text_entries ?? [];
    const englishEntry = entries.find((entry: any) => entry.language?.name === 'en');
    if (!englishEntry?.flavor_text) {
      return null;
    }

    return englishEntry.flavor_text.replace(/\f/g, ' ').replace(/\n/g, ' ').trim();
  }
}

