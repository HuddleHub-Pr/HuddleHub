import { UnauthorizedException } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { RefreshToken } from '../entities/refresh-token/refresh-token.entity.js';
import { User } from '../entities/user/user.entity.js';
import { JwtTokenService } from '../jwt/jwt-token.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  let service: AuthService;
  const mockUserRepository = {
    findOne: vi.fn(),
  };
  const mockRefreshTokenRepository = {
    create: vi.fn((data: unknown) => data),
    save: vi.fn().mockResolvedValue({}),
    findOne: vi.fn(),
    update: vi.fn().mockResolvedValue({ affected: 1 }),
  };
  const mockDataSource = {
    createQueryRunner: vi.fn(),
  };
  const mockJwtTokenService = {
    signAccessToken: vi.fn().mockResolvedValue('mock-access-token'),
    signRefreshToken: vi.fn().mockResolvedValue('mock-refresh-token'),
    verifyRefreshToken: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: DataSource, useValue: mockDataSource },
        { provide: getRepositoryToken(User), useValue: mockUserRepository },
        {
          provide: getRepositoryToken(RefreshToken),
          useValue: mockRefreshTokenRepository,
        },
        { provide: JwtTokenService, useValue: mockJwtTokenService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should throw UnauthorizedException when user is not found', async () => {
    mockUserRepository.findOne.mockResolvedValue(null);

    await expect(
      service.validateUser('missing@huddlehub.dev', 'password123'),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('should save hashed refresh token and return tokens on login', async () => {
    const user = {
      id: 'user-1',
      email: 'user@huddlehub.dev',
      name: 'Huddle User',
    } as User;

    const result = await service.login(user, {
      userAgent: 'vitest',
      ipAddress: '127.0.0.1',
    });

    expect(mockRefreshTokenRepository.save).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      accessToken: 'mock-access-token',
      refreshToken: 'mock-refresh-token',
    });
  });

  it('should revoke refresh token on logout', async () => {
    const result = await service.logout('mock-refresh-token');

    expect(mockRefreshTokenRepository.update).toHaveBeenCalledWith(
      expect.objectContaining({ isRevoked: false }),
      { isRevoked: true },
    );
    expect(result).toEqual({ message: 'Logged out' });
  });
});
