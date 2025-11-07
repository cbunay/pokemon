import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { CacheModule } from '@nestjs/cache-manager';
import { PokemonsController } from './pokemons.controller';
import { PokemonsService } from './pokemons.service';
import { PokeApiClient } from './infrastructure/pokeapi.client';

@Module({
  imports: [HttpModule, CacheModule.register({ ttl: 3600 })],
  controllers: [PokemonsController],
  providers: [PokemonsService, PokeApiClient],
})
export class PokemonsModule {}

