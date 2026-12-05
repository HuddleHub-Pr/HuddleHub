import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RefreshToken } from '../entities/refresh-token/refresh-token.entity.js';
import { User } from '../entities/user/user.entity.js';
import { AppJwtModule } from '../jwt/jwt.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([User, RefreshToken]), AppJwtModule],
  controllers: [AuthController],
  exports: [],
  providers: [AuthService],
})
export class AuthModule {}
