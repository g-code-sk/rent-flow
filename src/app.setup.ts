import { HttpStatus, INestApplication, ValidationError, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import express, { type NextFunction, type Request, type Response } from 'express';
import { AppException } from './common/exceptions/app.exception';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { EnvironmentVariables } from './config/env.validation';

function collectFieldErrors(
   errors: ValidationError[],
   prefix = '',
   fieldErrors: Record<string, string[]> = {},
): Record<string, string[]> {
   for (const error of errors) {
      const path = prefix ? `${prefix}.${error.property}` : error.property;
      if (error.constraints) {
         fieldErrors[path] = Object.values(error.constraints);
      }
      if (error.children && error.children.length > 0) {
         collectFieldErrors(error.children, path, fieldErrors);
      }
   }
   return fieldErrors;
}

export function configureApp(app: INestApplication, options?: { swagger?: boolean }): void {
   const configService = app.get(ConfigService<EnvironmentVariables, true>);
   const corsOrigin = configService.get('CORS_ORIGIN', { infer: true });
   const frontendOrigin = corsOrigin && corsOrigin !== '*' ? corsOrigin : 'http://localhost:5173';

   const expressApp = app.getHttpAdapter().getInstance() as express.Express;
   expressApp.set('trust proxy', 1);

   // better-auth reads the raw body; skip JSON parsing on /api/auth routes.
   const jsonParser = express.json({ limit: '32kb' });
   app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith('/api/auth')) {
         next();
         return;
      }
      jsonParser(req, res, next);
   });

   app.enableCors({
      origin: frontendOrigin,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
   });

   app.useGlobalPipes(
      new ValidationPipe({
         whitelist: true,
         forbidNonWhitelisted: true,
         transform: true,
         exceptionFactory: (errors: ValidationError[]) => {
            const fieldErrors = collectFieldErrors(errors);
            const firstMessage = Object.values(fieldErrors).flat()[0] ?? 'Neplatné údaje.';
            return new AppException(HttpStatus.BAD_REQUEST, 'validation_error', firstMessage, {
               formErrors: [],
               fieldErrors,
            });
         },
      }),
   );

   app.useGlobalFilters(new HttpExceptionFilter());

   if (options?.swagger) {
      const swaggerConfig = new DocumentBuilder()
         .setTitle('Ostane z nájmu API')
         .setDescription('Slovak long-term rental calculator and landlord tools API')
         .setVersion('1.0')
         .addCookieAuth('better-auth.session_token')
         .build();
      const document = SwaggerModule.createDocument(app, swaggerConfig);
      SwaggerModule.setup('api/docs', app, document);
   }
}
