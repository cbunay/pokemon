import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { configureApp } from '../src/main';
import { PokeApiClient } from '../src/pokemons/infrastructure/pokeapi.client';

describe('AppController (e2e)', () => {
  let app: INestApplication;
  const pokeApiClientMock = {
    getPokemonList: jest.fn(),
    getPokemonBase: jest.fn(),
    getPokemonSpecies: jest.fn(),
  };

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PokeApiClient)
      .useValue(pokeApiClientMock)
      .compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });
});
