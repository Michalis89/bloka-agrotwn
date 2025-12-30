import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, shareReplay } from 'rxjs';
import {
  DepartmentIncidents,
  GroupedIncidents,
  Incident,
  RawIncident,
} from './incident.model';
import { getRoadStatus } from './road-status.util';

@Injectable({
  providedIn: 'root',
})
export class IncidentsService {
  private readonly grouped$: Observable<GroupedIncidents>;

  constructor(private readonly http: HttpClient) {
    this.grouped$ = this.http
      .get<GroupedIncidents>('/assets/incidents-grouped.json')
      .pipe(shareReplay(1));
  }

  getGroupedIncidents(): Observable<GroupedIncidents> {
    return this.grouped$;
  }

  getAllIncidents(): Observable<Incident[]> {
    return this.grouped$.pipe(
      map((grouped) => {
        const incidents: Incident[] = [];
        Object.entries(grouped || {}).forEach(([policeDepartment, data]) => {
          const dept = data as DepartmentIncidents;
          (dept.incidents || []).forEach((raw: RawIncident, index) => {
            const incident: Incident = {
              id: `${policeDepartment}-${index}`,
              gepada: dept.gepad,
              policeDepartment,
              startTime: raw.startTime,
              location: raw.location,
              trafficMeasures: raw.trafficMeasures,
              status: raw.status,
              roadStatus: getRoadStatus(raw),
              geoPrecision: 'none',
            };
            incidents.push(incident);
          });
        });
        return incidents;
      })
    );
  }
}
