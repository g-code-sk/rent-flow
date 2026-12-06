import {
  ArrayMaxSize,
  Equals,
  IsArray,
  IsObject,
  IsString,
  Validate,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  type ValidationArguments,
} from 'class-validator';

export const SCENARIO_SCHEMA_VERSION = 1;
const INPUT_KEY = /^[A-Za-z][A-Za-z0-9]*$/;
const MAX_AMOUNT = 1_000_000_000;
const MAX_YEARLY_COUNT = 366;

@ValidatorConstraint({ name: 'validFormValues', async: false })
class ValidFormValuesConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return false;
    }

    const record = value as Record<string, unknown>;
    if (typeof record.rentMonthly !== 'number') {
      return false;
    }

    for (const [key, amount] of Object.entries(record)) {
      if (!INPUT_KEY.test(key) || key.length > 64) {
        return false;
      }
      if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0 || amount > MAX_AMOUNT) {
        return false;
      }
    }

    return true;
  }

  defaultMessage(): string {
    return 'Neplatné pole vstupu.';
  }
}

@ValidatorConstraint({ name: 'validFormYearlyCounts', async: false })
class ValidFormYearlyCountsConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return false;
    }

    for (const [key, count] of Object.entries(value as Record<string, unknown>)) {
      if (key === 'rentMonthly' || !INPUT_KEY.test(key) || key.length > 64) {
        return false;
      }
      if (typeof count !== 'number' || !Number.isInteger(count) || count < 0 || count > MAX_YEARLY_COUNT) {
        return false;
      }
    }

    return true;
  }

  defaultMessage(): string {
    return 'Neplatný ročný počet.';
  }
}

@ValidatorConstraint({ name: 'validActiveExpenseIds', async: false })
class ValidActiveExpenseIdsConstraint implements ValidatorConstraintInterface {
  validate(value: unknown, args: ValidationArguments): boolean {
    if (!Array.isArray(value)) {
      return false;
    }

    const dto = args.object as ScenarioSnapshotDto;
    if (typeof dto.formValues !== 'object' || dto.formValues === null) {
      return false;
    }
    if (typeof dto.formYearlyCounts !== 'object' || dto.formYearlyCounts === null) {
      return false;
    }

    const seen = new Set<string>();
    for (const id of value) {
      if (typeof id !== 'string') {
        return false;
      }
      const known =
        INPUT_KEY.test(id) && id in dto.formValues && id in dto.formYearlyCounts && !seen.has(id);
      if (!known) {
        return false;
      }
      seen.add(id);
    }

    return true;
  }

  defaultMessage(): string {
    return 'Neplatný zoznam výdavkov.';
  }
}

export class ScenarioSnapshotDto {
  @Equals(SCENARIO_SCHEMA_VERSION, { message: 'Neplatná verzia schémy.' })
  schemaVersion!: number;

  @IsObject({ message: 'Neplatné pole vstupu.' })
  @Validate(ValidFormValuesConstraint)
  formValues!: Record<string, number>;

  @IsObject({ message: 'Neplatný ročný počet.' })
  @Validate(ValidFormYearlyCountsConstraint)
  formYearlyCounts!: Record<string, number>;

  @IsArray({ message: 'Neplatný zoznam výdavkov.' })
  @ArrayMaxSize(100, { message: 'Neplatný zoznam výdavkov.' })
  @IsString({ each: true, message: 'Neplatný zoznam výdavkov.' })
  @Validate(ValidActiveExpenseIdsConstraint)
  activeExpenseIds!: string[];
}
