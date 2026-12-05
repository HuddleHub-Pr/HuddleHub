import { Module } from '@nestjs/common';
import { ConfigModule, type ConfigType } from '@nestjs/config';
import { JwtModule, type JwtSignOptions } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { jwtConfig } from '../config/jwt.config.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { JwtTokenService } from './jwt-token.service.js';
import { JwtStrategy } from './strategies/jwt.strategy.js';

@Module({
  imports: [
    ConfigModule.forFeature(jwtConfig),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule.forFeature(jwtConfig)],
      inject: [jwtConfig.KEY],
      useFactory: (config: ConfigType<typeof jwtConfig>) => ({
        privateKey: config.accessPrivateKey,
        publicKey: config.accessPublicKey,
        signOptions: {
          algorithm: 'RS256',
          expiresIn: config.accessExpiresIn as JwtSignOptions['expiresIn'],
        },
      }),
    }),
  ],
  providers: [JwtTokenService, JwtStrategy, JwtAuthGuard],
  exports: [PassportModule, JwtModule, JwtTokenService, JwtAuthGuard],
})
export class AppJwtModule {}
