import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { MAX_MESSAGE_LENGTH } from '../chat.types.js';

export class SendMessageDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @IsNotEmpty({ message: 'Message content cannot be empty' })
  @MaxLength(MAX_MESSAGE_LENGTH, {
    message: `Message content cannot exceed ${MAX_MESSAGE_LENGTH} characters`,
  })
  content!: string;
}
