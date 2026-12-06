import { Body, Controller, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import type { AuthenticatedUser } from '../auth/auth.constants';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { SaveScenarioResponseDto } from './dto/property-response.dto';
import { SaveScenarioDto } from './dto/save-scenario.dto';
import { ScenariosService } from './scenarios.service';

@UseGuards(AuthGuard)
@Controller('api/scenarios')
export class ScenariosController {
  constructor(private readonly scenariosService: ScenariosService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async save(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: SaveScenarioDto,
  ): Promise<SaveScenarioResponseDto> {
    return this.scenariosService.saveScenario(user.id, dto);
  }
}
