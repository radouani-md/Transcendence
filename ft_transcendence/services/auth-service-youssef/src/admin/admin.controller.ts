import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Param,
    Body,
    ParseIntPipe,
    UseGuards,
    Req,
    ForbiddenException,
    UnauthorizedException,
} from '@nestjs/common';

import { AdminService } from './admin.service.js';
import { CreateUserDto, UpdateUserDto } from './dto/admin.dto.js';
import { AuthGuard } from '../guards/auth.guard.js';
import type { AuthenticatedRequest } from '../guards/auth.guard.js';

@Controller('api/admin')
@UseGuards(AuthGuard)
export class AdminController {

    constructor(
        private readonly adminService: AdminService
    ) { }

    private checkAdmin(request: AuthenticatedRequest) {
        const payload = request.user;
        console.log("Admin role:", payload?.role);
        console.log("Admin ID:", payload?.id);

        if (!payload) {
            throw new UnauthorizedException('User not authenticated');
        }

        if (payload.role !== 'ADMIN') {
            throw new ForbiddenException('Admin access only');
        }

        return payload;
    }

    @Get('users')
    public getAllUsers(@Req() request: AuthenticatedRequest) {
        this.checkAdmin(request);

        return this.adminService.getAllUsers();
    }

    @Post('users')
    public postUser(
        @Body() body: CreateUserDto,
        @Req() request: AuthenticatedRequest
    ) {
        this.checkAdmin(request);

        return this.adminService.addUser(body);
    }

    @Patch('users/:id')
    public updateUser(
        @Param('id', ParseIntPipe) userId: number,
        @Body() body: UpdateUserDto,
        @Req() request: AuthenticatedRequest
    ) {
        this.checkAdmin(request);

        return this.adminService.updateUser(userId, body);
    }

    @Delete('users/:id')
    public deleteUser(
        @Param('id', ParseIntPipe) userId: number,
        @Req() request: AuthenticatedRequest
    ) {
        const payload = this.checkAdmin(request);

        if (Number(payload.id) === userId) {
            throw new ForbiddenException(
                'You cannot delete your own admin account'
            );
        }

        return this.adminService.deleteUser(userId);
    }
}