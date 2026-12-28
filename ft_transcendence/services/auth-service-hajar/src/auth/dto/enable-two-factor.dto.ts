import { IsString, Matches } from "class-validator";

export class EnableTwoFactorDto {
  @IsString()
  @Matches(/^\d{6}$/, {
    message: "The verification code must contain exactly 6 digits",
  })
  code!: string;
}