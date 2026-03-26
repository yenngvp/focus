import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';

const VALID_CREDENTIALS = {
  username: 'alphatrix',
  password: 'alphatrix$',
  name: 'Alex Sterling',
  email: 'alex.sterling@curator.app',
};

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}

  async login(loginDto: LoginDto) {
    const { username, password } = loginDto;

    if (
      username !== VALID_CREDENTIALS.username ||
      password !== VALID_CREDENTIALS.password
    ) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = {
      sub: 1,
      username: VALID_CREDENTIALS.username,
      name: VALID_CREDENTIALS.name,
      email: VALID_CREDENTIALS.email,
    };

    return {
      access_token: this.jwtService.sign(payload, {
        expiresIn: '7d',
      }),
      user: {
        name: VALID_CREDENTIALS.name,
        email: VALID_CREDENTIALS.email,
      },
    };
  }
}
