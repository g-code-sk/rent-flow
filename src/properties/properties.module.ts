import { Module } from '@nestjs/common';
import { PropertiesController } from './properties.controller';
import { PropertiesService } from './properties.service';
import { ScenariosController } from './scenarios.controller';
import { ScenariosService } from './scenarios.service';

@Module({
  controllers: [PropertiesController, ScenariosController],
  providers: [PropertiesService, ScenariosService],
})
export class PropertiesModule {}
