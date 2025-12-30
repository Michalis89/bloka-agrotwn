import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-road-status-summary',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="stats">
      <div class="card total">
        <p class="label">Σύνολο μπλόκων</p>
        <p class="value">{{ total }}</p>
      </div>
      <div class="card closed">
        <p class="label">🔴 Κλειστοί δρόμοι</p>
        <p class="value">{{ closed }}</p>
      </div>
      <div class="card open">
        <p class="label">🟢 Ανοιχτοί δρόμοι</p>
        <p class="value">{{ open }}</p>
      </div>
    </div>
  `,
  styles: [
    `
      .stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 0.75rem;
      }
      .card {
        border-radius: 12px;
        padding: 1rem 1.25rem;
        color: #f8fafc;
        box-shadow: 0 6px 18px rgba(15, 23, 42, 0.16);
      }
      .label {
        margin: 0;
        font-size: 0.95rem;
        color: #e2e8f0;
      }
      .value {
        margin: 0.2rem 0 0;
        font-size: 1.8rem;
        font-weight: 700;
        letter-spacing: -0.02em;
      }
      .total {
        background: #0f172a;
      }
      .closed {
        background: linear-gradient(135deg, #ef4444, #b91c1c);
      }
      .open {
        background: linear-gradient(135deg, #22c55e, #16a34a);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoadStatusSummaryComponent {
  @Input() total = 0;
  @Input() closed = 0;
  @Input() open = 0;
}
