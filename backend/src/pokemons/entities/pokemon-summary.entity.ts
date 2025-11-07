import { Expose } from 'class-transformer';

export class PokemonSummaryEntity {
  @Expose()
  name!: string;

  @Expose()
  url!: string;

  @Expose()
  index!: number;

  constructor(partial: Partial<PokemonSummaryEntity>) {
    Object.assign(this, partial);
  }
}

