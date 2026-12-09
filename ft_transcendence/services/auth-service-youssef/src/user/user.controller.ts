import { Controller, Post,Param,ParseIntPipe, Get,Patch, Put, Body, HttpStatus, HttpCode, UseGuards, NotFoundException } from '@nestjs/common';
import { UserService } from './user.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { AuthGuard  } from '../guards/auth.guard.js'
import { AuthRolesGuard } from '../guards/auth-role.guard.js';
import { CurrentUser } from '../decorators/current-user.decorator.js';
import { Roles } from '../decorators/user-role.decorator.js';
import { Role } from '../utils/enums.js'; 
import * as type from '../utils/type.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

@Controller("auth")
export class UserController {
    constructor(
        private readonly userService : UserService
    ){}

    @Get("users/:userId")
    async getPublicUser( @Param("userId", ParseIntPipe) userId: number) {
        return this.userService.getPublicUsers(userId);
            
    }

    @Post("register")
    public register(@Body() body: RegisterDto){
        return this.userService.register(body);
    }

    @Post("login")
    @HttpCode(HttpStatus.OK)
    public login(@Body() body: LoginDto){
        return this.userService.Login(body);
    }

    @Get("current-user")
    @UseGuards(AuthGuard)
    public getCurrentUser(@CurrentUser() payload: any) {
        
        return this.userService.getCurentUser(payload.id);
    }

    @Get()
    @Roles(Role.ADMIN)
    @UseGuards(AuthRolesGuard)
    public getAllUsers() {
        return this.userService.getAll();
    }

    @Put()
    @UseGuards(AuthGuard)
    public updateUser(@CurrentUser() payload: type.JWTPayloadType, @Body() body: UpdateUserDto){
        return this.userService.update(payload.id, body);

    }

}