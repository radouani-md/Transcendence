// Validation rules checked before the controller runs.
import {
  IsHexadecimal,
  IsNotEmpty,
  IsString,
  Length,
  MaxLength,
  MinLength,
} from 'class-validator';

// Body of POST /auth/reset-password.
export class ResetPasswordDto {
  // The token only contains 0-9 and a-f.
  @IsHexadecimal()
  // 32 random bytes written in hexadecimal are 64 characters.
  @Length(64, 64)
  // Secret token from the email link.
  token!: string;

  // Must be text.
  @IsString()
  // Same minimum as the signup.
  @MinLength(8)
  // bcrypt ignores everything after 72 bytes.
  @MaxLength(72)
  // The new password.
  newPassword!: string;

  // Must be text.
  @IsString()
  // Cannot be empty.
  @IsNotEmpty()
  // Must be equal to newPassword (checked in the service).
  confirmPassword!: string;
}
