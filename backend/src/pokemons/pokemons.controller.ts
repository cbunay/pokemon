import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PokemonsService } from './pokemons.service';
import { GetPokemonsQueryDto } from './dto/get-pokemons-query.dto';
import { GetPokemonParamDto } from './dto/get-pokemon-param.dto';

@Controller('pokemons')
@UseGuards(JwtAuthGuard)
export class PokemonsController {
  constructor(private readonly pokemonsService: PokemonsService) {}

  @Get()
  findAll(@Query() query: GetPokemonsQueryDto) {
    return this.pokemonsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param() params: GetPokemonParamDto) {
    return this.pokemonsService.findOne(params.id);
  }
}

