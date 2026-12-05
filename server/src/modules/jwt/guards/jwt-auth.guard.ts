import {
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { UNAUTHORIZED_CAUSE } from '../../common/constants/auth.constant.js';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator.js';

interface JwtRequestInfo {
  name?: string;
  expiredAt?: Date;
}

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private readonly reflector: Reflector) {
    super();
  }

  override canActivate(context: ExecutionContext) {
    if (context.getType() === 'ws') {
      return true;
    }

    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    return super.canActivate(context);
  }

  override handleRequest<TUser>(
    err: unknown,
    user: TUser,
    info: JwtRequestInfo,
  ): TUser {
    if (err) {
      throw err instanceof Error ? err : new UnauthorizedException();
    }

    if (!user) {
      if (info?.name === 'TokenExpiredError') {
        throw new UnauthorizedException(
          {
            message: 'Token đã hết hạn',
            code: UNAUTHORIZED_CAUSE.ACCESS_TOKEN.EXPIRED,
            expiredAt: info.expiredAt,
            additionalMessage: 'Please login again to continue.',
          },
          { cause: UNAUTHORIZED_CAUSE.ACCESS_TOKEN.EXPIRED },
        );
      }

      throw new UnauthorizedException(
        {
          message: 'Yêu cầu xác thực',
          code: UNAUTHORIZED_CAUSE.ACCESS_TOKEN.INVALID,
          additionalMessage: 'Please provide a valid token.',
        },
        { cause: UNAUTHORIZED_CAUSE.ACCESS_TOKEN.INVALID },
      );
    }

    return user;
  }
}
