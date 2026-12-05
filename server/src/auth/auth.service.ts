import { createHash } from 'node:crypto';
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { DataSource, Repository } from 'typeorm';
import { RefreshToken } from '../entities/refresh-token/refresh-token.entity.js';
import { User } from '../entities/user/user.entity.js';
import { JwtTokenService } from '../jwt/jwt-token.service.js';
import type { AuthResponseDto } from './dto/auth-response.dto.js';
import type { SignUpDto } from './dto/signup.dto.js';

interface LoginMetadata {
  userAgent?: string;
  ipAddress?: string;
}

const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

@Injectable()
export class AuthService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
    private readonly jwtTokenService: JwtTokenService,
  ) {}

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private async generateHashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  async validateUser(email: string, pass: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { email },
    });

    const hashToCompare = user?.password ?? '';
    const isPasswordValid = await bcrypt.compare(pass, hashToCompare);

    if (!user || !isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.status) {
      throw new UnauthorizedException(
        'Account is not activated or has been suspended. Please verify your email or contact support.',
      );
    }

    return user;
  }

  async createUser(dto: SignUpDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const existingUser = await queryRunner.manager.findOne(User, {
        where: { email: dto.email },
      });

      if (existingUser) {
        throw new ConflictException('User already exists');
      }

      const hashPassword = await this.generateHashPassword(dto.password);
      const newUser = queryRunner.manager.create(User, {
        email: dto.email,
        name: dto.name,
        password: hashPassword,
        status: true,
      });

      await queryRunner.manager.save(User, newUser);
      await queryRunner.commitTransaction();

      return {
        success: true,
        message: 'User created successfully',
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async login(user: User, meta: LoginMetadata = {}): Promise<AuthResponseDto> {
    const payload = {
      sub: user.id,
      email: user.email,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtTokenService.signAccessToken(payload),
      this.jwtTokenService.signRefreshToken(payload),
    ]);

    const refreshTokenEntity = this.refreshTokenRepository.create({
      tokenHash: this.hashToken(refreshToken),
      userId: user.id,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
      userAgent: meta.userAgent ?? null,
      ipAddress: meta.ipAddress ?? null,
    });
    await this.refreshTokenRepository.save(refreshTokenEntity);

    return {
      accessToken,
      refreshToken,
    };
  }

  async refresh(
    refreshToken: string,
    meta: LoginMetadata = {},
  ): Promise<AuthResponseDto> {
    let payload: { sub: string; email: string };
    try {
      payload = await this.jwtTokenService.verifyRefreshToken(refreshToken);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokenHash = this.hashToken(refreshToken);
    const storedToken = await this.refreshTokenRepository.findOne({
      where: { tokenHash },
      relations: { user: true },
    });

    if (
      !storedToken ||
      storedToken.isRevoked ||
      storedToken.expiresAt <= new Date() ||
      storedToken.userId !== payload.sub
    ) {
      throw new UnauthorizedException('Refresh token is revoked or expired');
    }

    if (!storedToken.user?.status) {
      throw new UnauthorizedException('Account is suspended or inactive');
    }

    // Rotate refresh token: revoke old token and issue a new pair
    await this.refreshTokenRepository.update(storedToken.id, {
      isRevoked: true,
    });

    return this.login(storedToken.user, meta);
  }

  async logout(refreshToken: string): Promise<{ message: string }> {
    const tokenHash = this.hashToken(refreshToken);
    await this.refreshTokenRepository.update(
      { tokenHash, isRevoked: false },
      { isRevoked: true },
    );
    return { message: 'Logged out' };
  }
}
