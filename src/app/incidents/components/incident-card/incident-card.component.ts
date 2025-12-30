import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Incident } from '../../incident.model';

@Component({
  selector: 'app-incident-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <article class="card">
      <header class="card-header">
        <div class="meta">
          <p class="police">{{ incident.policeDepartment || '—' }}</p>
          <p class="start" *ngIf="incident.startTime">Έναρξη: {{ incident.startTime }}</p>
        </div>
        <div class="status">
          <span class="badge" [ngClass]="roadClass">
            {{ roadLabel }}
          </span>
        </div>
      </header>

      <div class="title">
        <h3>{{ incident.location || 'Χωρίς τοποθεσία' }}</h3>
      </div>

      <div class="details">
        <details>
          <summary>Κυκλοφοριακές ρυθμίσεις</summary>
          <p>{{ incident.trafficMeasures || '—' }}</p>
        </details>
        <details>
          <summary>Κατάσταση / Παρατηρήσεις</summary>
          <p>{{ incident.status || '—' }}</p>
        </details>
      </div>
    </article>
  `,
  styles: [
    `
      .card {
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        padding: 1rem 1.1rem;
        background: #ffffff;
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        box-shadow: 0 12px 30px rgba(15, 23, 42, 0.06);
      }

      .card-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 1rem;
      }

      .meta {
        display: flex;
        flex-direction: column;
        gap: 0.15rem;
      }

      .police {
        margin: 0;
        font-size: 0.95rem;
        color: #475569;
        font-weight: 700;
      }

      .start {
        margin: 0;
        font-size: 0.85rem;
        color: #64748b;
      }

      .status {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
        align-items: center;
      }

      .badge {
        padding: 0.25rem 0.65rem;
        border-radius: 999px;
        font-weight: 700;
        font-size: 0.85rem;
        color: #0f172a;
        background: #e2e8f0;
      }

      .badge.closed {
        background: #fee2e2;
        color: #b91c1c;
      }

      .badge.open {
        background: #dcfce7;
        color: #15803d;
      }

      .title h3 {
        margin: 0;
        font-size: 1.2rem;
        color: #0f172a;
        letter-spacing: -0.01em;
      }

      .details {
        display: grid;
        gap: 0.5rem;
      }

      details {
        border: 1px solid #e2e8f0;
        border-radius: 10px;
        padding: 0.65rem 0.75rem;
        background: #f8fafc;
      }

      summary {
        font-weight: 700;
        cursor: pointer;
        color: #1e293b;
      }

      p {
        margin: 0.35rem 0 0;
        color: #475569;
        line-height: 1.5;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IncidentCardComponent {
  @Input({ required: true }) incident!: Incident;

  get roadLabel(): string {
    return this.incident.roadStatus === 'closed' ? 'Κλειστός δρόμος' : 'Ανοιχτός δρόμος';
  }

  get roadClass(): string {
    return this.incident.roadStatus === 'closed' ? 'closed' : 'open';
  }
}
