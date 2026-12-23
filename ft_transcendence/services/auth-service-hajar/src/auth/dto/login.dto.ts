import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';

export class LoginDto {
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(20)
  email!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(15)
  password!: string;
}