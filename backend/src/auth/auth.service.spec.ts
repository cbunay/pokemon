import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let authService: AuthService;
  let jwtService: jest.Mocked<JwtService>;

  beforeEach(() => {
    jwtService = {
      signAsync: jest.fn(),
    } as unknown as jest.Mocked<JwtService>;

    authService = new AuthService(jwtService);
  });

  it('issues a JWT access token when credentials are valid', async () => {
    jwtService.signAsync.mockResolvedValue('signed-token');

    await expect(
      authService.login({ username: 'admin', password: 'admin' }),
    ).resolves.toEqual({ access_token: 'signed-token' });

    expect(jwtService.signAsync).toHaveBeenCalledWith(
      { sub: 'admin', username: 'admin' },
      { expiresIn: '1h' },
    );
  });

  it('throws when credentials are invalid', async () => {
    await expect(
      authService.login({ username: 'admin', password: 'wrong' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);

    expect(jwtService.signAsync).not.toHaveBeenCalled();
  });
});

