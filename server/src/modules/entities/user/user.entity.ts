import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { RefreshToken } from '../refresh-token/refresh-token.entity.js';

@Entity('users')
@Unique(['email'])
@Index(['name', 'email'])
export class User {
  @ApiProperty({
    description: 'Unique identifier of user',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ApiProperty({ description: 'Email of user', example: 'example@gmail.com' })
  @Column({ unique: true, nullable: false })
  email!: string;

  @ApiHideProperty()
  @Column({ nullable: false })
  @Exclude({ toPlainOnly: true })
  password!: string;

  @ApiProperty({ description: 'Full name of user', example: 'John' })
  @Index()
  @Column({ nullable: false })
  name!: string;

  @ApiProperty({
    description: 'Avatar of user',
    example: 'https://example.com/avatar.jpg',
    nullable: true,
  })
  @Column({ type: 'varchar', nullable: true })
  avatar!: string | null;

  @ApiProperty({ description: 'Status of user', example: true })
  @Column({ default: true })
  status!: boolean;

  @ApiHideProperty()
  @OneToMany('RefreshToken', 'user')
  refreshTokens!: RefreshToken[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @DeleteDateColumn({ nullable: true })
  deletedAt?: Date;
}
