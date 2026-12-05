import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';
import { jwtConfig } from '../config/jwt.config.js';
import type { JwtPayload } from './jwt.types.js';

@Injectable()
export class JwtTokenService {
  constructor(
    private readonly jwtService: JwtService,
    @Inject(jwtConfig.KEY)
    private readonly config: ConfigType<typeof jwtConfig>,
  ) {}

  signAccessToken(payload: JwtPayload): Promise<string> {
    return this.jwtService.signAsync(payload, {
      privateKey: this.config.accessPrivateKey,
      algorithm: 'RS256',
      expiresIn: this.config.accessExpiresIn as JwtSignOptions['expiresIn'],
    });
  }

  signRefreshToken(payload: JwtPayload): Promise<string> {
    return this.jwtService.signAsync(payload, {
      privateKey: this.config.refreshPrivateKey,
      algorithm: 'RS256',
      expiresIn: this.config.refreshExpiresIn as JwtSignOptions['expiresIn'],
    });
  }

  verifyAccessToken(token: string): Promise<JwtPayload> {
    return this.jwtService.verifyAsync<JwtPayload>(token, {
      publicKey: this.config.accessPublicKey,
      algorithms: ['RS256'],
    });
  }

  verifyRefreshToken(token: string): Promise<JwtPayload> {
    return this.jwtService.verifyAsync<JwtPayload>(token, {
      publicKey: this.config.refreshPublicKey,
      algorithms: ['RS256'],
    });
  }
}
