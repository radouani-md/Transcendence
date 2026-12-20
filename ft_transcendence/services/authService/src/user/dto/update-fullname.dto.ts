import { IsString, IsNotEmpty, Length } from 'class-validator';

export class UpdateFullnameDto {
    @IsString()
    @IsNotEmpty()
    @Length(2, 150)
    fullname: string;
}