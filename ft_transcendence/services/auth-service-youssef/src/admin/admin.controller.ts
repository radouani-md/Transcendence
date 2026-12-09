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
} from '@nestjs/common';

import { AdminService } from './admin.service.js';
import { CreateUserDto, UpdateUserDto } from './dto/admin.dto.js';
import { AuthGuard } from '../guards/auth.guard.js';
import type { AuthenticatedRequest } from '../guards/auth.guard.js';



@Controller('api/admin')
export class AdminController {

    constructor(private readonly adminService: AdminService) { }

    @Get('users')
    @UseGuards(AuthGuard)
    public getAllUsers(@Req() request: AuthenticatedRequest) {
        const payload = request.user

        if (payload.role !== 'ADMIN')
            throw new ForbiddenException('Admin access only');

        return this.adminService.getAllUsers();
    }

    @Post('users')
    @UseGuards(AuthGuard)
    public postUser(@Body() body: CreateUserDto, @Req() request: AuthenticatedRequest) {
        const payload = request.user;
        if (payload.role !== 'ADMIN')
            throw new ForbiddenException('Admin access only');

        return this.adminService.addUser(body);
    }

    @Patch('users/:id')
    @UseGuards(AuthGuard)
    public updateUser(@Param('id', ParseIntPipe) userId: number, @Body() body: UpdateUserDto, @Req() request: AuthRequest) {
        const payload = request.user;
        if (payload.role !== 'ADMIN')
            throw new ForbiddenException('Admin access only');

        return this.adminService.updateUser(userId, body);
    }

    @Delete('users/:id')
    @UseGuards(AuthGuard)
    public deleteUser(@Param('id', ParseIntPipe) userId: number, @Req() request: AuthenticatedRequest) {
        const payload = request.user

        if (payload.role !== 'ADMIN')
            throw new ForbiddenException('Admin access only');
        if (payload.sub === userId)
            throw new ForbiddenException('You cannot delete your own admin account');

        return this.adminService.deleteUser(userId);
    }
}