import {IsString,
    IsNotEmpty,
    IsEmail,
    MaxLength,
    MinLength,
    Length,
    IsEnum
} from 'class-validator'

import { Role } from '../../generated/prisma/enums.js';
export class RegisterDto {
    @IsEmail()
    @MaxLength(250)
    @IsNotEmpty()
    email:string;

    @IsString()
    @MinLength(6)
    @IsNotEmpty()
    password:string;

    @IsString()
    @Length(2, 150)
    username:string;

    @IsString()
    @Length(2, 150)
    fullname: string;

    @IsString()
    @IsEnum(Role)
    role?: Role;

}