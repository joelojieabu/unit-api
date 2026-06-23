import { Injectable, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from 'src/user/user.service';
import { AuthProvider } from 'src/user/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
  ) {}

  async register(email: string, password: string, name?: string) {
    const existing = await this.userService.findByEmail(email);
    if (existing) throw new ConflictException('Email already in use');
    const user = await this.userService.createLocalUser(email, password, name);
    return this.generateToken(user);
  }

  async validateLocalUser(email: string, password: string) {
    const user = await this.userService.findByEmail(email);
    if (!user || !(await this.userService.validatePassword(user, password)))
      return null;
    return user;
  }

  async validateOAuthUser(profile: {
    email: string;
    providerId: string;
    provider: AuthProvider;
    name?: string;
    picture?: string;
  }) {
    return this.userService.findOrCreateOAuthUser(profile);
  }

  generateToken(user: any) {
    const payload = { sub: user.id, email: user.email };
    return {
      access_token: this.jwtService.sign(payload),
      user: { id: user.id, email: user.email, name: user.name },
    };
  }
}