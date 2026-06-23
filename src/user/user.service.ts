import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthProvider, User } from './user.entity';
import { AppDataSource } from 'src/main';

@Injectable()
export class UserService {
  userRepository = AppDataSource.getRepository(User);

  async findByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { email },
    });
  }

  async findByProviderId(provider: AuthProvider, providerId: string) {
    return await this.userRepository.findOne({
      where: { provider, providerId },
    });
  }

  async createLocalUser(
    email: string,
    password: string,
    username?: string,
  ): Promise<User> {
    const existingUserByUsername = await this.userRepository.findOne({
      where: { username },
    });

    if (existingUserByUsername) {
      throw new HttpException('Username already exists', HttpStatus.CONFLICT);
    }

    const existingUserByEmail = await this.userRepository.findOne({
      where: { email: email },
    });

    if (existingUserByEmail) {
      throw new HttpException('Email already exists', HttpStatus.CONFLICT);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = this.userRepository.create({
      id: Date.now().toString(),
      email,
      passwordHash,
      provider: AuthProvider.LOCAL,
      username,
      createdAt: new Date(),
    });

    try {
      const savedUser = await this.userRepository.save(newUser);
      const { passwordHash, ...result } = savedUser;
      return result;
    } catch (error) {
      throw new HttpException(
        'Failed to create user',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async findOrCreateOAuthUser(profile: {
    email: string;
    providerId: string;
    provider: AuthProvider;
    name?: string;
    picture?: string;
  }): Promise<User> {
    let user = await this.findByProviderId(
      profile.provider,
      profile.providerId,
    );

    if (!user) {
      user = await this.findByEmail(profile.email);
    }

    if (!user) {
      const newUser = this.userRepository.create({
        id: Date.now().toString(),
        ...profile,
        createdAt: new Date(),
      });

      try {
        const savedUser = await this.userRepository.save(newUser);
        return savedUser;
      } catch (error) {
        throw new HttpException(
          'Failed to create user',
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    }
    return user;
  }

  async validatePassword(user: User, password: string): Promise<boolean> {
    if (!user.passwordHash) return false;
    return bcrypt.compare(password, user.passwordHash);
  }
}
