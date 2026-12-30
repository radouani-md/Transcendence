import { IsNotEmpty, IsString, MaxLength } from "class-validator"; // 2FA: validation tools

export class DisableTwoFactorDto { // 2FA: body of the disable route
  @IsString() // 2FA: must be text
  @IsNotEmpty() // 2FA: cannot be empty
  @MaxLength(40) // 2FA: same maximum as the login
  password!: string; // 2FA: current password of the user
} // 2FA: end of this block