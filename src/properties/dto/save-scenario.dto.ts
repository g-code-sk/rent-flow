import { Transform, Type } from 'class-transformer';
import {
  IsDefined,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  Validate,
  ValidateIf,
  ValidateNested,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  type ValidationArguments,
} from 'class-validator';
import { ScenarioSnapshotDto } from './scenario-snapshot.dto';

export const PROPERTY_MESSAGES = {
  duplicatePropertyName: 'Nehnuteľnosť s týmto názvom už máte.',
  propertyNameRequired: 'Zadajte názov nehnuteľnosti.',
  propertyNameTooLong: 'Názov nehnuteľnosti môže mať najviac 80 znakov.',
  scenarioNameRequired: 'Zadajte názov scenára.',
  scenarioNameTooLong: 'Názov scenára môže mať najviac 80 znakov.',
  propertyChoice: 'Vyberte nehnuteľnosť alebo zadajte nový názov.',
  propertyNotFound: 'Nehnuteľnosť sa nenašla.',
} as const;

@ValidatorConstraint({ name: 'propertyChoiceXor', async: false })
class PropertyChoiceXorConstraint implements ValidatorConstraintInterface {
  validate(_value: unknown, args: ValidationArguments): boolean {
    const dto = args.object as SaveScenarioDto;
    const hasPropertyId = dto.propertyId !== undefined;
    const hasPropertyName = dto.propertyName !== undefined;
    return hasPropertyId !== hasPropertyName;
  }

  defaultMessage(): string {
    return PROPERTY_MESSAGES.propertyChoice;
  }
}

export class SaveScenarioDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: PROPERTY_MESSAGES.scenarioNameRequired })
  @MinLength(1, { message: PROPERTY_MESSAGES.scenarioNameRequired })
  @MaxLength(80, { message: PROPERTY_MESSAGES.scenarioNameTooLong })
  name!: string;

  @IsOptional()
  @IsUUID('all', { message: 'Vyberte nehnuteľnosť.' })
  propertyId?: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @ValidateIf((o: SaveScenarioDto) => o.propertyName !== undefined)
  @IsString({ message: PROPERTY_MESSAGES.propertyNameRequired })
  @MinLength(1, { message: PROPERTY_MESSAGES.propertyNameRequired })
  @MaxLength(80, { message: PROPERTY_MESSAGES.propertyNameTooLong })
  @Validate(PropertyChoiceXorConstraint)
  propertyName?: string;

  @IsDefined({ message: 'Neplatné údaje.' })
  @ValidateNested()
  @Type(() => ScenarioSnapshotDto)
  snapshot!: ScenarioSnapshotDto;
}
