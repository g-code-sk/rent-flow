import { ScenarioSnapshotDto } from './scenario-snapshot.dto';

export class ListedScenarioDto {
  id!: string;
  name!: string;
  createdAt!: Date;
  snapshot!: ScenarioSnapshotDto;
}

export class PropertySummaryDto {
  id!: string;
  name!: string;
  updatedAt!: Date;
  scenarios!: ListedScenarioDto[];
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
