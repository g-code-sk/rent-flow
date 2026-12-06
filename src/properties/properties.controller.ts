import { Controller, Get, UseGuards } from '@nestjs/common';
import type { AuthenticatedUser } from '../auth/auth.constants';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { ListPropertiesResponseDto } from './dto/property-response.dto';
import { PropertiesService } from './properties.service';

@UseGuards(AuthGuard)
@Controller('api/properties')
export class PropertiesController {
  constructor(private readonly propertiesService: PropertiesService) {}

  @Get()
  async list(@CurrentUser() user: AuthenticatedUser): Promise<ListPropertiesResponseDto> {
    const properties = await this.propertiesService.listByUser(user.id);
    return { properties };
  }
}
