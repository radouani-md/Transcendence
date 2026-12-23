import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  type AuthenticatedUser,
  type JwtPayload,
  isValidUserRole,
  isValidUuid,
} from './auth.types.js';
// Asks the auth service if the session is still valid.
import { requireActiveSession } from './active-session.js';

@Injectable()
export class JwtTokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  extractBearerToken(authorizationHeader: string | undefined): string | null {
    if (!authorizationHeader) {
      return null;
    }

    const parts = authorizationHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
      return null;
    }

    return parts[1];
  }

  async verifyAccessToken(token: string): Promise<AuthenticatedUser> {
    if (!token) {
      throw new UnauthorizedException('Access token is missing');
    }

    let payload: unknown;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: this.configService.getOrThrow<string>('JWT_SECRET'),
        algorithms: ['HS256'],
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }

    if (typeof payload !== 'object' || payload === null) {
      throw new UnauthorizedException('Invalid token payload');
    }

    const claims = payload as Record<string, unknown>;
    if (!isValidUuid(claims.sub) || !isValidUserRole(claims.role)) {
      throw new UnauthorizedException('Invalid token payload');
    }

    // SEC-08: refuse deleted users even if their token is not expired.
    await requireActiveSession(token);

    return {
      id: claims.sub.toLowerCase(),
      role: claims.role,
    };
  }
}
