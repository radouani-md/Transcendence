import { IsString, IsNotEmpty, Length } from 'class-validator';

export class UpdatefullNameDto {
    @IsString()
    @IsNotEmpty()
    @Length(2, 150)
    fullName: string;
}