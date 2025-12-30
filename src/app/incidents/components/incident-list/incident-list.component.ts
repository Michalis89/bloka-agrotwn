import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Incident } from '../../incident.model';

@Component({
  selector: 'app-incident-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="list">
      <details *ngFor="let group of groups" open>
        <summary>
          <div class="dept">
            <div class="title">{{ group.displayName }}</div>
            <div class="meta">
              <span class="badge">{{ group.incidents.length }} {{ group.incidents.length === 1 ? 'μπλόκο' : 'μπλόκα' }}</span>
              <span class="gepad" *ngIf="group.gepad">{{ group.gepad }}</span>
            </div>
          </div>
        </summary>
        <div class="incidents">
          <div *ngFor="let incident of group.incidents" class="incident">
            <div class="row">
              <div class="row-left">
                <span class="status" [class.closed]="incident.roadStatus === 'closed'">
                  {{ incident.roadStatus === 'closed' ? 'Κλειστός δρόμος' : 'Ανοιχτός δρόμος' }}
                </span>
                <span class="time">{{ incident.startTime }}</span>
              </div>
              <span class="chip">Μπλόκο</span>
            </div>
            <div class="location">{{ incident.location || '—' }}</div>
            <div class="details" *ngIf="incident.trafficMeasures">
              {{ incident.trafficMeasures }}
            </div>
            <div class="details subtle" *ngIf="incident.status">
              {{ incident.status }}
            </div>
          </div>
        </div>
      </details>
    </div>
  `,
  styles: [
    `
      .list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }
      details {
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        background: #ffffff;
        box-shadow: 0 14px 30px rgba(15, 23, 42, 0.05);
        padding: 0.75rem 1rem;
      }
      summary {
        cursor: pointer;
        list-style: none;
      }
      summary::-webkit-details-marker {
        display: none;
      }
      .dept {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.75rem;
        padding: 0.35rem 0;
      }
      .title {
        font-weight: 700;
        font-size: 1.1rem;
        letter-spacing: -0.01em;
      }
      .meta {
        display: flex;
        gap: 0.5rem;
        align-items: center;
        flex-wrap: wrap;
      }
      .badge {
        background: #e0f2fe;
        color: #0ea5e9;
        padding: 0.3rem 0.65rem;
        border-radius: 999px;
        font-weight: 700;
        box-shadow: 0 4px 10px rgba(14, 165, 233, 0.18);
      }
      .gepad {
        color: #475569;
        font-size: 0.95rem;
      }
      .incidents {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 0.75rem;
        margin-top: 0.75rem;
      }
      .incident {
        border: 1px solid #e2e8f0;
        border-radius: 10px;
        padding: 0.85rem;
        background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%);
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
        box-shadow: 0 10px 24px rgba(15, 23, 42, 0.05);
      }
      .row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.5rem;
      }
      .row-left {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        flex-wrap: wrap;
      }
      .status {
        padding: 0.2rem 0.55rem;
        border-radius: 999px;
        font-weight: 700;
        background: #dcfce7;
        color: #15803d;
        box-shadow: 0 4px 10px rgba(21, 128, 61, 0.15);
      }
      .status.closed {
        background: #fee2e2;
        color: #b91c1c;
        box-shadow: 0 4px 10px rgba(185, 28, 28, 0.18);
      }
      .time {
        color: #475569;
        font-size: 0.9rem;
      }
      .chip {
        background: #e2e8f0;
        color: #0f172a;
        padding: 0.2rem 0.55rem;
        border-radius: 999px;
        font-weight: 600;
        font-size: 0.8rem;
      }
      .location {
        font-weight: 700;
        color: #0f172a;
        letter-spacing: -0.005em;
      }
      .details {
        color: #475569;
        font-size: 0.95rem;
        line-height: 1.5;
      }
      .details.subtle {
        color: #64748b;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IncidentListComponent {
  @Input() groups: Array<{
    department: string;
    displayName: string;
    gepad: string;
    incidents: Incident[];
  }> = [];
}
