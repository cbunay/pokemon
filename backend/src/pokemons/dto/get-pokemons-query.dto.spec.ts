import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { GetPokemonsQueryDto } from './get-pokemons-query.dto';

describe('GetPokemonsQueryDto', () => {
  it('applies default values when query params are missing', async () => {
    const dto = plainToInstance(GetPokemonsQueryDto, {});

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
    expect(dto.limit).toBe(20);
    expect(dto.offset).toBe(0);
    expect(dto.sort).toBe('number');
    expect(dto.order).toBe('asc');
  });

  it('casts numeric strings and trims search input', async () => {
    const dto = plainToInstance(GetPokemonsQueryDto, {
      limit: '5',
      offset: '10',
      search: '  pika  ',
      sort: 'name',
      order: 'desc',
    });

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
    expect(dto.limit).toBe(5);
    expect(dto.offset).toBe(10);
    expect(dto.search).toBe('pika');
    expect(dto.sort).toBe('name');
    expect(dto.order).toBe('desc');
  });
});

