import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { describe, expect, it } from 'vitest';
import { JwtTokenService } from './jwt-token.service.js';

const TEST_SECRET = 'unit-test-secret-key';
const USER_ID = '11111111-1111-4111-8111-111111111111';

function createService(): {
  service: JwtTokenService;
  jwtService: JwtService;
} {
  const jwtService = new JwtService({});
  const configService = {
    getOrThrow: (key: string) => {
      if (key === 'JWT_SECRET') return TEST_SECRET;
      throw new Error(`Missing config ${key}`);
    },
  } as unknown as ConfigService;

  return {
    service: new JwtTokenService(jwtService, configService),
    jwtService,
  };
}

describe('JwtTokenService', () => {
  it('extracts bearer tokens strictly', () => {
    const { service } = createService();

    expect(service.extractBearerToken('Bearer abc.def.ghi')).toBe(
      'abc.def.ghi',
    );
    expect(service.extractBearerToken(undefined)).toBeNull();
    expect(service.extractBearerToken('Basic abc')).toBeNull();
    expect(service.extractBearerToken('Bearer ')).toBeNull();
    expect(service.extractBearerToken('Bearer a b')).toBeNull();
  });

  it('verifies a valid HS256 token and normalizes user ID', async () => {
    const { service, jwtService } = createService();
    const token = await jwtService.signAsync(
      { sub: USER_ID.toUpperCase(), role: 'FAN', email: 'a@example.com' },
      { secret: TEST_SECRET, algorithm: 'HS256', expiresIn: '1h' },
    );

    await expect(service.verifyAccessToken(token)).resolves.toEqual({
      id: USER_ID,
      role: 'FAN',
    });
  });

  it('rejects tokens signed with a wrong secret', async () => {
    const { service, jwtService } = createService();
    const token = await jwtService.signAsync(
      { sub: USER_ID, role: 'FAN' },
      { secret: 'wrong-secret', algorithm: 'HS256' },
    );

    await expect(service.verifyAccessToken(token)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('rejects expired tokens', async () => {
    const { service, jwtService } = createService();
    const token = await jwtService.signAsync(
      { sub: USER_ID, role: 'FAN' },
      { secret: TEST_SECRET, algorithm: 'HS256', expiresIn: -10 },
    );

    await expect(service.verifyAccessToken(token)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('rejects tokens with non-UUID sub or invalid role', async () => {
    const { service, jwtService } = createService();

    const badSub = await jwtService.signAsync(
      { sub: 'not-a-uuid', role: 'FAN' },
      { secret: TEST_SECRET, algorithm: 'HS256' },
    );
    await expect(service.verifyAccessToken(badSub)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );

    const badRole = await jwtService.signAsync(
      { sub: USER_ID, role: 'SUPERUSER' },
      { secret: TEST_SECRET, algorithm: 'HS256' },
    );
    await expect(service.verifyAccessToken(badRole)).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
