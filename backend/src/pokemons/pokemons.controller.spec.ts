import { Test } from '@nestjs/testing';
import { ExecutionContext } from '@nestjs/common';
import { PokemonsController } from './pokemons.controller';
import { PokemonsService } from './pokemons.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { APP_GUARD } from '@nestjs/core';

describe('PokemonsController', () => {
  let controller: PokemonsController;
  let service: PokemonsService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [PokemonsController],
      providers: [
        {
          provide: PokemonsService,
          useValue: {
            findAll: jest.fn(),
            findOne: jest.fn(),
          },
        },
        {
          provide: APP_GUARD,
          useClass: JwtAuthGuard,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({
        canActivate: jest.fn().mockResolvedValue(true),
      })
      .compile();

    controller = moduleRef.get(PokemonsController);
    service = moduleRef.get(PokemonsService);
  });

  it('delegates list retrieval to service', async () => {
    const dto = { limit: 20, offset: 0, search: '', sort: 'number', order: 'asc' };
    (service.findAll as jest.Mock).mockResolvedValue({ data: [], meta: { total: 0, limit: 20, offset: 0 } });

    await expect(controller.findAll(dto as any)).resolves.toEqual({
      data: [],
      meta: { total: 0, limit: 20, offset: 0 },
    });

    expect(service.findAll).toHaveBeenCalledWith(dto);
  });

  it('delegates detail retrieval to service', async () => {
    (service.findOne as jest.Mock).mockResolvedValue({ id: 25, name: 'pikachu' });

    await expect(controller.findOne({ id: '25' } as any)).resolves.toEqual({ id: 25, name: 'pikachu' });
    expect(service.findOne).toHaveBeenCalledWith('25');
  });
});

