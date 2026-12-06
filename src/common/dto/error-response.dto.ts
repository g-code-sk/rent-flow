export class ValidationErrorDetailsDto {
  formErrors!: string[];
  fieldErrors!: Record<string, string[]>;
}

export class ErrorResponseDto {
  statusCode!: number;
  code!: string;
  message!: string;
  details?: unknown;
}
