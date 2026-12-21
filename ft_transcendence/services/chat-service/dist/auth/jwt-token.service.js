var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { isValidUserRole, isValidUuid, } from './auth.types.js';
let JwtTokenService = class JwtTokenService {
    jwtService;
    configService;
    constructor(jwtService, configService) {
        this.jwtService = jwtService;
        this.configService = configService;
    }
    extractBearerToken(authorizationHeader) {
        if (!authorizationHeader) {
            return null;
        }
        const parts = authorizationHeader.split(' ');
        if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
            return null;
        }
        return parts[1];
    }
    async verifyAccessToken(token) {
        if (!token) {
            throw new UnauthorizedException('Access token is missing');
        }
        let payload;
        try {
            payload = await this.jwtService.verifyAsync(token, {
                secret: this.configService.getOrThrow('JWT_SECRET'),
                algorithms: ['HS256'],
            });
        }
        catch {
            throw new UnauthorizedException('Invalid or expired access token');
        }
        if (typeof payload !== 'object' || payload === null) {
            throw new UnauthorizedException('Invalid token payload');
        }
        const claims = payload;
        if (!isValidUuid(claims.sub) || !isValidUserRole(claims.role)) {
            throw new UnauthorizedException('Invalid token payload');
        }
        return {
            id: claims.sub.toLowerCase(),
            role: claims.role,
        };
    }
};
JwtTokenService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [JwtService,
        ConfigService])
], JwtTokenService);
export { JwtTokenService };
//# sourceMappingURL=jwt-token.service.js.map