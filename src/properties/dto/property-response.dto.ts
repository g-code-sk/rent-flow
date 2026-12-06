import { ScenarioSnapshotDto } from './scenario-snapshot.dto';

export class PropertySummaryDto {
  id!: string;
  name!: string;
  updatedAt!: Date;
}

export class ListPropertiesResponseDto {
  properties!: PropertySummaryDto[];
}

export class SavedPropertyRefDto {
  id!: string;
  name!: string;
}

export class SavedScenarioDto {
  id!: string;
  name!: string;
  propertyId!: string;
  snapshot!: ScenarioSnapshotDto;
  createdAt!: Date;
}

export class SaveScenarioResponseDto {
  property!: SavedPropertyRefDto;
  scenario!: SavedScenarioDto;
}
