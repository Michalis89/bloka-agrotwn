import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Incident } from '../../incident.model';

@Component({
  selector: 'app-incident-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './incident-list.component.html',
  styleUrls: ['./incident-list.component.scss'],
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
