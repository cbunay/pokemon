import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { JwtStrategy } from './jwt.strategy';

describe('JwtStrategy', () => {
  it('configures passport with secret and validate returns payload', async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockImplementation((key: string, defaultValue: string) => {
              if (key === 'JWT_SECRET') {
                return 'test-secret';
              }

              return defaultValue;
            }),
          },
        },
      ],
    }).compile();

    const strategy = moduleRef.get(JwtStrategy);
    const configService = moduleRef.get(ConfigService);

    expect(configService.get).toHaveBeenCalledWith('JWT_SECRET', 'local-secret');
    await expect(strategy.validate({ sub: 'admin', username: 'admin' })).resolves.toEqual({
      sub: 'admin',
      username: 'admin',
    });
  });
});

