import { Expose } from 'class-transformer';

export class PokemonBaseStatEntity {
  @Expose()
  name!: string;

  @Expose()
  stat!: number;

  constructor(partial: Partial<PokemonBaseStatEntity>) {
    Object.assign(this, partial);
  }
}

export class PokemonEntity {
  @Expose()
  id!: number;

  @Expose()
  order!: number;

  @Expose()
  name!: string;

  @Expose()
  image!: string | null;

  @Expose()
  types!: string[];

  @Expose()
  weight!: number;

  @Expose()
  height!: number;

  @Expose()
  abilities!: string[];

  @Expose()
  baseStats!: PokemonBaseStatEntity[];

  @Expose()
  description?: string | null;

  constructor(partial: Partial<PokemonEntity>) {
    Object.assign(this, partial);
  }
}

