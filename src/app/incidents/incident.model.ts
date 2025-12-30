export type IncidentActivity = 'active' | 'inactive' | 'unknown';

export interface Incident {
  id: string;
  gepada?: string;
  policeDepartment: string;
  startTime: string;
  location: string;
  trafficMeasures: string;
  status: string;
  roadStatus: 'open' | 'closed';
  lastSourceUpdate?: string;
  sourceFile?: 'north' | 'south';
  lat?: number;
  lng?: number;
  geoPrecision?: 'exact' | 'known' | 'department' | 'none';
}

export interface RawIncident {
  startTime: string;
  location: string;
  trafficMeasures: string;
  status: string;
}

export interface DepartmentIncidents {
  gepad: string;
  incidents: RawIncident[];
}

export interface IncidentsMetadata {
  lastUpdate?: string;
}

export interface GroupedIncidents {
  [department: string]: DepartmentIncidents | IncidentsMetadata | undefined;
  _metadata?: IncidentsMetadata;
}
