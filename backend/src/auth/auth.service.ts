import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';

const VALID_USERNAME = 'admin';
const VALID_PASSWORD = 'admin';

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  async login(credentials: LoginDto) {
    if (!this.areCredentialsValid(credentials)) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { sub: VALID_USERNAME, username: VALID_USERNAME };

    return {
      access_token: await this.jwtService.signAsync(payload, {
        expiresIn: '1h',
      }),
    };
  }

  private areCredentialsValid({ username, password }: LoginDto) {
    return username === VALID_USERNAME && password === VALID_PASSWORD;
  }
}

