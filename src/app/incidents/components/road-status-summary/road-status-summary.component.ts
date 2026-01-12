import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-road-status-summary',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './road-status-summary.component.html',
  styleUrls: ['./road-status-summary.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoadStatusSummaryComponent {
  @Input() total = 0;
  @Input() closed = 0;
  @Input() open = 0;
}
