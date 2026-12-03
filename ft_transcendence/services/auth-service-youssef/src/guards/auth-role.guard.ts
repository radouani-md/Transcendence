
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
import { Reflector } from '@nestjs/core';
import { UserType } from '../generated/prisma/enums.js';
import { UserService } from '../user/user.service.js';
import { CURRENT_USER_KEY } from '../constants/constants.js';

type AuthenticatedRequest = Request & {
  user?: JWTPayloadType;
};

@Injectable()
export class AuthRolesGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly reflector: Reflector,
    private readonly userService: UserService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {

    const roles: UserType = this.reflector.getAllAndOverride('roles', [context.getHandler(), context.getClass()])
    if (!roles || roles.length === 0)
        return false;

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

        const user = await this.userService.getCurentUser(payload.id);
        if (!user) return false;

        if (roles.includes(user.userType)) {
            request[CURRENT_USER_KEY] = payload;
            return true;
        }

      return true;
    } catch {
      throw new UnauthorizedException(
        'Access denied, invalid token',
      );
    }
  }
}
