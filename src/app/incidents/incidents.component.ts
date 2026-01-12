import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, combineLatest, map } from 'rxjs';
import { Incident } from './incident.model';
import { IncidentsService } from './incidents.service';
import { RoadStatusSummaryComponent } from './components/road-status-summary/road-status-summary.component';
import { GeoCacheMapComponent } from './components/geo-cache-map/geo-cache-map.component';
import { IncidentListComponent } from './components/incident-list/incident-list.component';
import { ThemeToggleComponent } from '../shared/components/theme-toggle/theme-toggle.component';

@Component({
  selector: 'app-incidents-component',
  standalone: true,
  imports: [
    CommonModule,
    RoadStatusSummaryComponent,
    GeoCacheMapComponent,
    IncidentListComponent,
    ThemeToggleComponent,
  ],
  templateUrl: './incidents.component.html',
  styleUrl: './incidents.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IncidentsComponent {
  readonly incidents$: Observable<Incident[]>;
  readonly stats$: Observable<{ total: number; open: number; closed: number }>;
  readonly grouped$: Observable<
    Array<{
      department: string;
      displayName: string;
      gepad: string;
      incidents: Incident[];
    }>
  >;

  constructor(private readonly incidentsService: IncidentsService) {
    this.incidents$ = this.incidentsService
      .getAllIncidents()
      .pipe(
        map((items) =>
          items.filter((i) => (i.location || '').trim().length > 0)
        )
      );

    this.stats$ = this.incidents$.pipe(
      map((items) => ({
        total: items.length,
        open: items.filter((i) => i.roadStatus === 'open').length,
        closed: items.filter((i) => i.roadStatus === 'closed').length,
      }))
    );

    this.grouped$ = combineLatest([
      this.incidentsService.getGroupedIncidents(),
      this.incidents$,
    ]).pipe(
      map(([grouped, incidents]) => {
        const list: Array<{
          department: string;
          displayName: string;
          gepad: string;
          incidents: Incident[];
        }> = [];
        Object.entries(grouped || {}).forEach(([department, data]) => {
          if (department === '_metadata' || !data || !('incidents' in data)) {
            return;
          }
          const deptIncidents = incidents.filter(
            (i) => i.policeDepartment === department
          );
          if (deptIncidents.length === 0) {
            return;
          }
          const displayName = this.formatDepartment(department);
          list.push({
            department,
            displayName,
            gepad: data.gepad,
            incidents: deptIncidents,
          });
        });
        return list.sort((a, b) =>
          a.displayName.localeCompare(b.displayName, 'el')
        );
      })
    );
  }

  private formatDepartment(value: string): string {
    if (!value) {
      return '';
    }
    return value.replace(/^Δ\.\s*Α\.?\s*/i, '').trim();
  }
}
