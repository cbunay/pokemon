import { IsNotEmpty, IsString } from 'class-validator';

export class GetPokemonParamDto {
  @IsString()
  @IsNotEmpty()
  id!: string;
}

