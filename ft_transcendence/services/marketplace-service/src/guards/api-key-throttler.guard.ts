import { ExecutionContext, Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

@Injectable()
export class ApiKeyThrottlerGuard extends ThrottlerGuard {
  // Count by API key, not by IP.
  protected async getTracker(req: Record<string, any>): Promise<string> {
    return `api-key-${req.apiKey.id}`;
  }

  // One counter for all endpoints together.
  protected generateKey(
    _context: ExecutionContext, tracker: string, name: string,
  ): string {
    return `${name}-${tracker}`;
  }
}