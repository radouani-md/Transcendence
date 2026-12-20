import { Controller, Post, Req,Param,ParseIntPipe, Get,Patch, Put, Body, HttpStatus, HttpCode, UseGuards, NotFoundException, Delete } from '@nestjs/common';
import { UserService } from './user.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { UpdateFullnameDto } from './dto/update-fullname.dto.js';
import { UpdateUsernameDto } from './dto/update-username.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import {UpdateEmailDto} from './dto/update-email.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { AuthGuard  } from '../guards/auth.guard.js'
import { AuthRolesGuard } from '../guards/auth-role.guard.js';
import { CurrentUser } from '../decorators/current-user.decorator.js';
import { Roles } from '../decorators/user-role.decorator.js';
import { Role } from '../utils/enums.js'; 
import * as type from '../utils/type.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

interface AuthenticateReqoust {
    user?: {
        id?: number;
        userId?: number;
        sub?: number;
        username: string;
        fullname: string;
        email: string;
        role: string;
    }
}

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

    @Patch('username')
    @UseGuards(AuthGuard)
    updateUsername(@Req() req:AuthenticateReqoust, @Body() body: UpdateUsernameDto) {
        
        return this.userService.updateUsername(req.user?.id, body.username);
    }

    @Patch('fullname')
    @UseGuards(AuthGuard)
    updateFullname(@Req() req:AuthenticateReqoust, @Body() body: UpdateFullnameDto) {
        
        return this.userService.updateFullname(req.user?.id, body.fullname);
    }

    @Patch('email')
    @UseGuards(AuthGuard)
    updateEmail(@Req() req:AuthenticateReqoust, @Body() body: UpdateEmailDto) {

        return this.userService.updateEmail(req.user?.id, body.email);
    }

    @Patch('password')
    @UseGuards(AuthGuard)
    changePassword(@Req() req:AuthenticateReqoust, @Body() body: ChangePasswordDto) {

        return this.userService.changePassword(
            req.user?.id,
            body.currentPassword,
            body.newPassword,
            body.confirmPassword
        );
    }

    @Delete('delete:userId')
    @UseGuards(AuthGuard)
    deleteUser(@Param("userId", ParseIntPipe) userId: number){
        return this.userService.deleteUser(userId);
    }

}