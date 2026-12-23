
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
// Asks the auth service if the session is still valid.
import { requireActiveSession } from './active-session.js';

type UserRole = 'FAN' | 'CLUB' | 'ADMIN';

// The JWT created by Auth Hajar
export type JwtPayload = {
  sub: string;
  email: string;
  role: UserRole;
  fullName: string;
};

// The user information used by Social Service
export type AuthRequest = Request & {
  user: {
    id: string;
    role: UserRole;
  };
};

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthRequest>();

    const [type, token] =
      request.headers.authorization?.split(' ') ?? [];

    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Token missing');
    }

    let payload: JwtPayload;

    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(
        token,
        {
          secret: this.configService.getOrThrow<string>('JWT_SECRET'),
          algorithms: ['HS256'],
        },
      );
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }

    // Validate the UUID stored in "sub"
    if (
      typeof payload?.sub !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(payload.sub) ||
      !['FAN', 'CLUB', 'ADMIN'].includes(payload.role)
    ) {
      throw new UnauthorizedException('Invalid token payload');
    }

    // SEC-08: refuse deleted users even if their token is not expired.
    await requireActiveSession(token);

    // Convert sub to id for Social Service
    request.user = {
      id: payload.sub,
      role: payload.role,
    };

    return true;
  }
}
