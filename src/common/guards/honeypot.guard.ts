import { CanActivate, ExecutionContext, HttpStatus, Injectable } from '@nestjs/common';
import type { Request, Response } from 'express';

@Injectable()
export class HoneypotGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const http = context.switchToHttp();
    const req = http.getRequest<Request>();
    const res = http.getResponse<Response>();

    const body = req.body as { website?: unknown } | undefined;
    if (typeof body?.website === 'string' && body.website.length > 0) {
      res.status(HttpStatus.NO_CONTENT).end();
      return false;
    }

    return true;
  }
}
