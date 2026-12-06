import { Controller, Get } from '@nestjs/common';

export class HealthResponseDto {
  status!: string;
}

@Controller()
export class HealthController {
  @Get('health')
  getHealth(): HealthResponseDto {
    return { status: 'ok' };
  }

  @Get('api/health')
  getApiHealth(): HealthResponseDto {
    return { status: 'ok' };
  }
}
