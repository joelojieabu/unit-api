export enum AuthProvider {
  LOCAL = 'local',
  GOOGLE = 'google',
  APPLE = 'apple',
}

import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id!: string;

  @Column({
    length: 100,
  })
  email!: string;

  @Column()
  passwordHash?: string; // null for OAuth users

  @Column()
  provider!: AuthProvider;

  @Column()
  providerId?: string; // Google/Apple user ID

  @Column({
    length: 100,
  })
  username?: string;

  @Column()
  picture?: string;

  @Column()
  createdAt!: Date;
}