// Error 401.
import { UnauthorizedException } from '@nestjs/common';
// Only the type is needed here.
import type { PrismaService } from '../../prisma/prisma.service.js';

// SEC-07 and SEC-08: check the token against the database, not only its signature.
export async function requireActiveSession(
  // Database access given by the guard.
  prisma: PrismaService,
  // sub is the user id, ver is the session version saved in the token.
  payload: { sub: string; ver?: number },
) {
  // Look for the user of this token.
  const user = await prisma.user.findUnique({
    // Search by user id.
    where: { id: payload.sub },
    // Read only what we need.
    select: { id: true, role: true, sessionVersion: true },
  });

  // User deleted, or password changed since this token was created. Old tokens without ver count as 0.
  if (!user || user.sessionVersion !== (payload.ver ?? 0)) {
    // Answer 401.
    throw new UnauthorizedException('Session is no longer valid');
  }

  // Give the fresh role to the guard.
  return user;
}
