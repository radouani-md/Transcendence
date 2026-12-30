
import {
  IsString,
  IsOptional,
  MaxLength,
} from 'class-validator';

export class UpdateBioDto {
  @IsOptional()
  @IsString()
  @MaxLength(150)
  bio?: string;

}