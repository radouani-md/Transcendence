// Validation rules checked before the controller runs.
import { IsEmail, IsNotEmpty, MaxLength } from 'class-validator';

// Body of POST /auth/forgot-password.
export class ForgotPasswordDto {
  // Must look like an email address.
  @IsEmail()
  // Cannot be empty.
  @IsNotEmpty()
  // Longest email address allowed by the standard.
  @MaxLength(100)
  // Email of the account to recover.
  email!: string;
}
