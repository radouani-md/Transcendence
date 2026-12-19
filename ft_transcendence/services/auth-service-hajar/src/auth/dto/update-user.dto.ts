import {IsString,
    IsNotEmpty,
    MinLength,
    Length,
    IsOptional
} from 'class-validator'


export class UpdateUserDto {

    @IsString()
    @MinLength(6)
    @IsNotEmpty()
    @IsOptional()
    password:string;

    @IsString()
    @Length(2, 150)
    @IsOptional()
    username:string;

}