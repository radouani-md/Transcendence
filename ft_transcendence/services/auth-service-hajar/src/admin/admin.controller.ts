import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Param,
    Body,
    UseGuards,
    Req,
    ForbiddenException,
    UnauthorizedException,
    ParseUUIDPipe,
    ParseIntPipe,
    Query,
} from '@nestjs/common';

import { AdminService } from './admin.service.js';
import { CreateUserDto, UpdateUserDto } from './dto/admin.dto.js';
import { JwtAuthGuard } from '../auth/guards/auth.guard.js';
import type { AuthRequest } from '../auth/guards/auth.guard.js';

@Controller('api/admin')
@UseGuards(JwtAuthGuard)
export class AdminController {

    constructor(
        private readonly adminService: AdminService
    ) { }

    private checkAdmin(request: AuthRequest) {
        const payload = request.user;

        if (!payload) {
            throw new UnauthorizedException('User not authenticated');
        }

        if (payload.role !== 'ADMIN') {
            throw new ForbiddenException('Admin access only');
        }

        return payload;
    }

    @Get('users')
    public getAllUsers(@Req() request: AuthRequest, @Query('cursor', new ParseUUIDPipe({ optional: true })) cursor: string | undefined) {
        this.checkAdmin(request);

        return this.adminService.getAllUsers(cursor);
    }

    @Post('users')
    public postUser(
        @Body() body: CreateUserDto,
        @Req() request: AuthRequest
    ) {
        this.checkAdmin(request);

        return this.adminService.addUser(body);
    }

    @Patch('users/:id')
    public updateUser(
        @Param('id', ParseUUIDPipe) userId: string,
        @Body() body: UpdateUserDto,
        @Req() request: AuthRequest
    ) {
        this.checkAdmin(request);

        return this.adminService.updateUser(userId, body);
    }

    @Delete('users/:id')
    public deleteUser(
        @Param('id', ParseUUIDPipe) userId: string,
        @Req() request: AuthRequest
    ) {
        const payload = this.checkAdmin(request);

        if (payload.id === userId) {
            throw new ForbiddenException(
                'You cannot delete your own admin account'
            );
        }

        return this.adminService.deleteUser(userId);
    }
}