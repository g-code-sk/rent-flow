import { Transform } from 'class-transformer';
import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateFeedbackDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Napíšte, čo by ste použili' })
  @MinLength(1, { message: 'Napíšte, čo by ste použili' })
  @MaxLength(5000, { message: 'Najviac 5000 znakov' })
  body!: string;

  @Transform(({ value }) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
  })
  @IsOptional()
  @IsEmail({}, { message: 'Neplatný e-mail' })
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  website?: string;
}
