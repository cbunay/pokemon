import { ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { JwtAuthGuard } from './jwt-auth.guard';

jest.mock('@nestjs/passport', () => ({
  AuthGuard: jest.fn().mockImplementation(() => {
    return class {
      canActivate = jest.fn().mockResolvedValue(true);
    };
  }),
}));

describe('JwtAuthGuard', () => {
  it('delegates to passport AuthGuard implementation', async () => {
    const guard = new JwtAuthGuard();
    const context = {} as ExecutionContext;

    await expect(guard.canActivate(context)).resolves.toBe(true);
  });

  it('is an instance of AuthGuard("jwt")', () => {
    const guard = new JwtAuthGuard();
    const PassportGuard = (AuthGuard as unknown as jest.Mock).mock.results[0].value;

    expect(guard).toBeInstanceOf(PassportGuard);
  });
});

