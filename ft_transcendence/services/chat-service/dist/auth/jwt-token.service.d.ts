import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { type AuthenticatedUser } from './auth.types.js';
export declare class JwtTokenService {
    private readonly jwtService;
    private readonly configService;
    constructor(jwtService: JwtService, configService: ConfigService);
    extractBearerToken(authorizationHeader: string | undefined): string | null;
    verifyAccessToken(token: string): Promise<AuthenticatedUser>;
}
