import { CanActivate, ExecutionContext, HttpStatus, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { AppException } from '../common/exceptions/app.exception';
import { AuthenticatedUser, UNAUTHENTICATED_MESSAGE } from './auth.constants';
import { AuthService } from './auth.service';

export type RequestWithUser = Request & { user?: AuthenticatedUser };

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const user = await this.authService.getSessionUser(request.headers);

    if (!user) {
      throw new AppException(HttpStatus.UNAUTHORIZED, 'unauthenticated', UNAUTHENTICATED_MESSAGE);
    }

    request.user = user;
    return true;
  }
}
