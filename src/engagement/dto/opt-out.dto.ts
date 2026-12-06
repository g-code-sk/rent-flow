import { Transform } from 'class-transformer';
import { IsEmail, IsOptional, IsString, MaxLength } from 'class-validator';

export class OptOutDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsEmail({}, { message: 'Neplatný e-mail' })
  email!: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  website?: string;
}
