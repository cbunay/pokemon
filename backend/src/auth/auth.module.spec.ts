import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { AuthModule } from './auth.module';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';

describe('AuthModule', () => {
  it('provides AuthService, JwtService, and JwtStrategy', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AuthModule],
    }).compile();

    expect(moduleRef.get(AuthService)).toBeInstanceOf(AuthService);
    expect(moduleRef.get(JwtService)).toBeInstanceOf(JwtService);
    expect(moduleRef.get(JwtStrategy)).toBeInstanceOf(JwtStrategy);
  });

  it('registers ConfigService globally for strategy usage', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AuthModule],
    }).compile();

    expect(moduleRef.get(ConfigService)).toBeInstanceOf(ConfigService);
  });
});

