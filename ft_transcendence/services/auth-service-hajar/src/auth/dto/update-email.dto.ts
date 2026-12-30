import { IsEmail, IsNotEmpty, MaxLength } from 'class-validator';

export class UpdateEmailDto {
    @IsEmail()
    @IsNotEmpty()
    @MaxLength(60)
    email: string;
}