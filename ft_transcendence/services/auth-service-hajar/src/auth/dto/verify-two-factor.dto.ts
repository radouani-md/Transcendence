import { IsNotEmpty, IsString, Matches } from "class-validator";

export class VerifyTwoFactorDto {
  // Temporary token returned after the user enters their password.
  @IsString()
  @IsNotEmpty()
  challengeToken!: string;

  // 2FA: Six-digit code sent by email.
  @IsString()
  @Matches(/^\d{6}$/, {
    message: "The verification code must contain exactly 6 digits",
  })
  code!: string;
}