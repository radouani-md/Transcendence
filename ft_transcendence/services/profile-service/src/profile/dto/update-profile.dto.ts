
import {
  IsString,
  IsOptional,
  IsNotEmpty,
} from 'class-validator';

export class UpdateProfileDto {

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  avatarUrl?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  coverUrl?: string;
}
