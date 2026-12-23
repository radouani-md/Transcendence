import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';

// add chatgpt
import { isUUID } from "class-validator";
//
// Database access.
import { PrismaService } from '../../prisma/prisma.service';
// Check of the session in the database.
import { requireActiveSession } from './active-session';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    // Checks the signature of the token.
    private readonly jwtService: JwtService,
    // Needed to check the user.
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing access token');
    }

    const token = authHeader.split(' ')[1];

    // Content of the token, declared here to use it after the try block.
    let payload: { sub: string; ver?: number };

    try {
      // Check the signature and the expiration date.
      payload = await this.jwtService.verifyAsync(token);

      // add chatgpt
      if (typeof payload.sub !== "string" ||
        !isUUID(payload.sub))
      {
        throw new UnauthorizedException("Invalid user ID");
      }
      //

    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }

    // SEC-08: refuse deleted users and old sessions.
    const user = await requireActiveSession(this.prisma, payload);
    // Use the role from the database, the one in the token can be old.
    request.user = { ...payload, role: user.role };

    return true;
  }
}