import {
    IsArray,
    IsString,
    ArrayNotEmpty,
    ArrayMaxSize
} from 'class-validator';

export class UsersBatchDto {

    @IsArray()
    @ArrayNotEmpty()
    @ArrayMaxSize(100)
    @IsString({ each: true })
    userIds: string[];
}