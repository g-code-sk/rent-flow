import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { ThrottlerException } from '@nestjs/throttler';
import type { Response } from 'express';
import { ErrorResponseDto } from '../dto/error-response.dto';
import { AppException } from '../exceptions/app.exception';

const STATUS_TO_CODE: Partial<Record<number, string>> = {
  [HttpStatus.BAD_REQUEST]: 'bad_request',
  [HttpStatus.UNAUTHORIZED]: 'unauthenticated',
  [HttpStatus.FORBIDDEN]: 'forbidden',
  [HttpStatus.NOT_FOUND]: 'not_found',
  [HttpStatus.CONFLICT]: 'conflict',
  [HttpStatus.TOO_MANY_REQUESTS]: 'rate_limited',
};

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const body = this.buildErrorBody(exception);
    response.status(body.statusCode).json(body);
  }

  private buildErrorBody(exception: unknown): ErrorResponseDto {
    if (exception instanceof AppException) {
      return {
        statusCode: exception.getStatus(),
        code: exception.code,
        message: exception.message,
        ...(exception.details !== undefined ? { details: exception.details } : {}),
      };
    }

    if (exception instanceof ThrottlerException) {
      return {
        statusCode: HttpStatus.TOO_MANY_REQUESTS,
        code: 'rate_limited',
        message: 'Príliš veľa pokusov. Skúste neskôr.',
      };
    }

    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const res = exception.getResponse();

      if (statusCode === HttpStatus.NOT_FOUND) {
        return {
          statusCode,
          code: 'not_found',
          message: 'Nenájdené.',
        };
      }

      const rawMessage =
        typeof res === 'object' && res !== null && 'message' in res ? (res as { message: unknown }).message : exception.message;
      const message = Array.isArray(rawMessage) ? String(rawMessage[0] ?? 'Neplatné údaje.') : String(rawMessage);

      return {
        statusCode,
        code: STATUS_TO_CODE[statusCode] ?? 'http_error',
        message,
      };
    }

    this.logger.error('Unhandled exception', exception instanceof Error ? exception.stack : String(exception));
    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      code: 'internal_error',
      message: 'Niečo sa pokazilo.',
    };
  }
}
