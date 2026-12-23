import { Injectable, UnauthorizedException } from '@nestjs/common';
import { randomBytes, createHash } from 'crypto';
import { PrismaService } from '../../prisma/prisma.service';

// ACC-06: an old refresh token still works for 30 seconds, so two tabs can refresh together.
const ROTATION_GRACE_MS = 30_000;

@Injectable()
export class RefreshTokenService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string) {
    // Generate a secure random refresh token
    const refreshToken = randomBytes(64).toString('hex');

    // Create a SHA-256 hash for database storage
    const tokenHash = createHash('sha256')
      .update(refreshToken)
      .digest('hex');

    // Set expiration to 7 days
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // Remove the matching tokens of this user.
    await this.prisma.refreshToken.deleteMany({
      where: {
        userId,
        OR: [
          // Expired tokens.
          { expiresAt: { lte: new Date() } },
          // Already replaced and the 30 seconds are over.
          { rotatedAt: { lt: new Date(Date.now() - ROTATION_GRACE_MS) } },
        ],
      },
    });

    // Save the hash in PostgreSQL
    await this.prisma.refreshToken.create({
      data: {
        tokenHash,
        userId,
        expiresAt,
      },
    });

    // Return the original token
    return refreshToken;
  }

  async verify(refreshToken: string) {
    const tokenHash = createHash('sha256')
      .update(refreshToken)
      .digest('hex');

    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
    });

    if (!storedToken || storedToken.expiresAt <= new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    if (
      // The token was already replaced by a newer one.
      storedToken.rotatedAt &&
      // And the 30 seconds are over: refuse it.
      Date.now() - storedToken.rotatedAt.getTime() > ROTATION_GRACE_MS
    ) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    return storedToken;
  }

  // Mark the token as replaced instead of deleting it.
  async markRotated(tokenId: string) {
    await this.prisma.refreshToken.updateMany({
      // Only the first refresh sets the date.
      where: { id: tokenId, rotatedAt: null },
      // Start of the 30 seconds.
      data: { rotatedAt: new Date() },
    });
  }

  // Used by the logout.
  async revoke(tokenId: string, userId: string) {
    // Remove the matching tokens of this user.
    await this.prisma.refreshToken.deleteMany({
      where: {
        userId,
        // Delete this token and the ones that were already replaced.
        OR: [{ id: tokenId }, { rotatedAt: { not: null } }],
      },
    });
  }
}
