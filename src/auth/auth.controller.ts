import { All, Controller, Req, Res } from '@nestjs/common';
import { toNodeHandler } from 'better-auth/node';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';

@Controller('api/auth')
export class AuthController {
  private readonly handler: ReturnType<typeof toNodeHandler>;

  constructor(private readonly authService: AuthService) {
    this.handler = toNodeHandler(this.authService.auth);
  }

  @All()
  async handleRoot(@Req() req: Request, @Res() res: Response): Promise<void> {
    await this.handler(req, res);
  }

  @All('*path')
  async handleWildcard(@Req() req: Request, @Res() res: Response): Promise<void> {
    await this.handler(req, res);
  }
}
