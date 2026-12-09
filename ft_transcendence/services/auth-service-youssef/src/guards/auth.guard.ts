
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';

import type { Request } from 'express';
import type { JWTPayloadType } from '../utils/type.js';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

export type AuthenticatedRequest = Request & {
  user?: JWTPayloadType;
};

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    const [type, token] = request.headers.authorization?.split(' ') ?? [];

    if (!token || type !== 'Bearer') {
      throw new UnauthorizedException('Access denied, no token provided',);
    }

    try {
      const payload = await this.jwtService.verifyAsync<JWTPayloadType>(
          token,
          {
            secret: this.configService.getOrThrow<string>(
              'JWT_SECRET',
            ),
          },
        );

      request.user = payload;

      return true;
    } catch {
      throw new UnauthorizedException(
        'Access denied, invalid token',
      );
    }
  }
}
