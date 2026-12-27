import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ApiKeyService {
    constructor(private readonly prisma: PrismaService) { }

    private hashKey(key: string) {
        return createHash('sha256').update(key).digest('hex');
    }

    async createKey(ownerId: string, name: string) {

        const activeKeys = await this.prisma.apiKey.count({
            where: { ownerId, revokedAt: null },
        });

        if (activeKeys >= 5)
            throw new BadRequestException('You can have only 5 active API keys');

        const key = `tl_${randomBytes(32).toString('hex')}`;

        const saved = await this.prisma.apiKey.create({
            data: { name, ownerId, keyHash: this.hashKey(key) },
            select: { id: true, name: true, createdAt: true },
        });

        // The real key is returned only this one time.
        return { ...saved, key };
    }

    listKeys(ownerId: string) {
        return this.prisma.apiKey.findMany({
            where: { ownerId },
            select: { id: true, name: true, createdAt: true, revokedAt: true },
            orderBy: { id: 'desc' },
        });
    }

    async revokeKey(id: number, ownerId: string) {
        const result = await this.prisma.apiKey.updateMany({
            where: { id, ownerId, revokedAt: null },
            data: { revokedAt: new Date() },
        });

        if (result.count === 0) throw new NotFoundException('API key not found');

        return { message: 'API key revoked' };
    }

    findActiveKey(key: string) {
        return this.prisma.apiKey.findFirst({
            where: { keyHash: this.hashKey(key), revokedAt: null },
            select: { id: true, ownerId: true },
        });
    }

}