
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';

export class LoginDto {
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(54)
  email!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  password!: string;
}
