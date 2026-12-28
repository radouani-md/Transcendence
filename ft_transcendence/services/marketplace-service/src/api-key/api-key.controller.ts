import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../guards/auth.guard.js';
import type { AuthRequest } from '../guards/auth.guard.js';
import { ApiKeyService } from './api-key.service.js';
import { CreateApiKeyDto } from './dto/api-key.dto.js';


@Controller('api/product/keys')
@UseGuards(JwtAuthGuard)
export class ApiKeyController {
    constructor(private readonly apiKeyService: ApiKeyService) { }

    @Post()
    create(@Body() body: CreateApiKeyDto, @Req() request: AuthRequest) {
        return this.apiKeyService.createKey(request.user.id, body.name);
    }

    @Get()
    list(@Req() request: AuthRequest) {
        return this.apiKeyService.listKeys(request.user.id);
    }

    @Delete(':id')
    revoke(@Param('id', ParseIntPipe) id: number, @Req() request: AuthRequest) {
        return this.apiKeyService.revokeKey(id, request.user.id);
    }

}