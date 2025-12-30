import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { combineLatest, map, shareReplay } from 'rxjs';
import { Observable } from 'rxjs';
import { GroupedIncidents, RawIncident } from '../incident.model';
import { getRoadStatus } from '../road-status.util';

export interface GeoCacheEntry {
  lat: number | null;
  lng: number | null;
  label: string;
  region?: string;
  prefecture?: string;
}

export type GeoCache = Record<string, GeoCacheEntry>;

export interface GeoMarker extends GeoCacheEntry {
  key: string;
  incident?: RawIncident;
  roadStatus?: 'open' | 'closed';
  policeDepartment?: string;
}

@Injectable({
  providedIn: 'root',
})
export class GeoCacheService {
  private readonly geoCache$: Observable<GeoCache>;
  private readonly incidents$: Observable<GroupedIncidents>;

  constructor(private readonly http: HttpClient) {
    this.geoCache$ = this.http
      .get<GeoCache>('/assets/geo-cache.json')
      .pipe(shareReplay(1));

    this.incidents$ = this.http
      .get<GroupedIncidents>('/assets/incidents-grouped.json')
      .pipe(shareReplay(1));
  }

  getCache(): Observable<GeoCache> {
    return this.geoCache$;
  }

  getLastUpdate(): Observable<string | null> {
    return this.incidents$.pipe(
      map((groupedIncidents) => groupedIncidents._metadata?.lastUpdate ?? null)
    );
  }

  getMarkers(): Observable<GeoMarker[]> {
    return combineLatest([this.geoCache$, this.incidents$]).pipe(
      map(([cache, groupedIncidents]) => {
        const markers: GeoMarker[] = [];

        // Flatten all incidents from all departments
        const allIncidents = new Map<string, { incident: RawIncident; department: string }>();
        Object.entries(groupedIncidents).forEach(([department, data]) => {
          // Skip metadata entry
          if (department === '_metadata' || !data || !('incidents' in data)) {
            return;
          }
          data.incidents.forEach((incident) => {
            allIncidents.set(incident.location, { incident, department });
          });
        });

        // Create markers for all incidents
        allIncidents.forEach(({ incident, department }, location) => {
          const geoEntry = cache[location];
          const roadStatus = getRoadStatus(incident);

          markers.push({
            key: location,
            lat: geoEntry?.lat ?? null,
            lng: geoEntry?.lng ?? null,
            label: geoEntry?.label || location,
            region: geoEntry?.region,
            prefecture: geoEntry?.prefecture,
            incident,
            roadStatus,
            policeDepartment: department,
          });
        });

        return markers;
      })
    );
  }
}
