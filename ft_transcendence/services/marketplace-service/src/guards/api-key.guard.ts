import {
  CanActivate, ExecutionContext, Injectable, UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { ApiKeyService } from '../api-key/api-key.service.js';

export type ApiKeyRequest = Request & {
  apiKey: { id: number; ownerId: string };
};

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly apiKeyService: ApiKeyService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<ApiKeyRequest>();
    const key = request.headers['x-api-key'];

    if (typeof key !== 'string' || !key)
      throw new UnauthorizedException('API key missing');

    const apiKey = await this.apiKeyService.findActiveKey(key);
    if (!apiKey) throw new UnauthorizedException('Invalid API key');

    request.apiKey = apiKey;
    return true;
  }
}