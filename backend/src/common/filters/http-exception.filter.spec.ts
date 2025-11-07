import { ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { HttpExceptionFilter } from './http-exception.filter';

const createArgumentsHost = (status = HttpStatus.BAD_REQUEST, path = '/test') => {
  const json = jest.fn();
  const statusMock = jest.fn().mockReturnValue({ json });
  const response = { status: statusMock } as unknown as Response;

  const switchToHttp = () => ({
    getResponse: () => response,
    getRequest: () => ({ url: path }),
  });

  return {
    switchToHttp,
  } as unknown as ArgumentsHost;
};

describe('HttpExceptionFilter', () => {
  let filter: HttpExceptionFilter;

  beforeEach(() => {
    filter = new HttpExceptionFilter();
  });

  it('formats HttpException responses with status, message, timestamp, and path', () => {
    const host = createArgumentsHost(HttpStatus.NOT_FOUND, '/pokemons/1');
    const exception = new HttpException('Not found', HttpStatus.NOT_FOUND);

    filter.catch(exception, host);

    const response = host.switchToHttp().getResponse<Response>();
    expect(response.status).toHaveBeenCalledWith(HttpStatus.NOT_FOUND);
    expect(response.status().json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'Not found',
        path: '/pokemons/1',
        timestamp: expect.any(String),
      }),
    );
  });

  it('handles non-HttpException errors gracefully', () => {
    const host = createArgumentsHost(HttpStatus.INTERNAL_SERVER_ERROR, '/pokemons');
    const error = new Error('Unexpected');

    filter.catch(error, host);

    const response = host.switchToHttp().getResponse<Response>();
    expect(response.status).toHaveBeenCalledWith(HttpStatus.INTERNAL_SERVER_ERROR);
    expect(response.status().json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Unexpected',
        path: '/pokemons',
        timestamp: expect.any(String),
      }),
    );
  });

  it('concatenates array messages and falls back when empty', () => {
    const host = createArgumentsHost(HttpStatus.BAD_REQUEST, '/pokemons');
    const exception = new HttpException(
      { statusCode: HttpStatus.BAD_REQUEST, message: ['first', 'second'] },
      HttpStatus.BAD_REQUEST,
    );

    filter.catch(exception, host);

    const response = host.switchToHttp().getResponse<Response>();
    expect(response.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    expect(response.status().json).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'first, second',
      }),
    );

    const emptyMessageHost = createArgumentsHost(HttpStatus.BAD_REQUEST, '/pokemons');
    const emptyException = new HttpException({ statusCode: 400 }, HttpStatus.BAD_REQUEST);

    filter.catch(emptyException, emptyMessageHost);

    const emptyResponse = emptyMessageHost.switchToHttp().getResponse<Response>();
    expect(emptyResponse.status().json).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'Internal server error' }),
    );
  });
});

