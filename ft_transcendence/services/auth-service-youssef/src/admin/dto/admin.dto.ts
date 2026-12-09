import {
    IsEmail,
    IsEnum,
    IsNotEmpty,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';

import { Role } from '../../generated/prisma/client.js';

export class CreateUserDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(30)
    username: string;
    
    @IsString()
    @IsNotEmpty()
    @MaxLength(30)
    fullname: string;

    @IsEmail()
    email: string;

    @IsString()
    @MinLength(8)
    password: string;

    @IsEnum(Role)
    role: Role;
}


export class UpdateUserDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(30)
    username: string;
}