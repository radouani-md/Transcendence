import { IsDateString, IsIn, IsInt, IsNotEmpty, IsString, Min } from "class-validator";
import { SECTIONS } from "./sections";

export class CreateTicketDto {
  @IsString() @IsNotEmpty() homeTeam: string;
  @IsString() @IsNotEmpty() awayTeam: string;
  @IsDateString() startsAt: string;
  @IsIn(Object.keys(SECTIONS)) section: string;
  @IsInt() @Min(1) price: number;
}
