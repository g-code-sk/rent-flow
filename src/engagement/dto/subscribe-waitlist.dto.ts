import { Transform } from 'class-transformer';
import { Equals, IsEmail, IsOptional, IsString, MaxLength } from 'class-validator';

export class SubscribeWaitlistDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsEmail({}, { message: 'Neplatný e-mail' })
  email!: string;

  @Equals(true, { message: 'Potvrďte súhlas so zasielaním e-mailov' })
  consent!: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  website?: string;
}
