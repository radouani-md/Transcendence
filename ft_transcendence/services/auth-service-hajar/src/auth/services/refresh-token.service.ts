import { Injectable, UnauthorizedException } from '@nestjs/common';
import { randomBytes, createHash } from 'crypto';
import { PrismaService } from '../../prisma/prisma.service';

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

  return storedToken;
}

async revoke(tokenId: string) {
  await this.prisma.refreshToken.delete({
    where: { id: tokenId },
  });
}
}
