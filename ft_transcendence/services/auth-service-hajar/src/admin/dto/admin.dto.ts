import {
    IsEmail,
    IsEnum,
    IsNotEmpty,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';
import { UserRole } from '../../../generated/prisma/enums';


export class CreateUserDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(30)
    username: string;
    
    @IsString()
    @IsNotEmpty()
    @MaxLength(30)
    fullName: string;

    @IsEmail()
    email: string;

    @IsString()
    @MinLength(8)
    password: string;

    @IsEnum(UserRole)
    role: UserRole;
}


export class UpdateUserDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(30)
    username: string;
}