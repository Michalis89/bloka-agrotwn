import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-incident-filters',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="filters">
      <div class="control">
        <label for="search">Αναζήτηση τοποθεσίας</label>
        <input
          id="search"
          type="search"
          name="search"
          [ngModel]="search"
          (ngModelChange)="onSearchChange($event)"
          placeholder="Πληκτρολόγησε τοποθεσία"
        />
      </div>
      <div class="control inline">
        <label class="checkbox">
          <input
            type="checkbox"
            [ngModel]="showInactive"
            (ngModelChange)="onShowInactiveChange($event)"
          />
          <span>Εμφάνιση ανενεργών</span>
        </label>
      </div>
    </div>
  `,
  styles: [
    `
      .filters {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        gap: 0.75rem;
      }

      .control {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
      }

      .control.inline {
        justify-content: flex-end;
      }

      label {
        font-weight: 600;
        color: #1e293b;
      }

      select,
      input[type='search'] {
        padding: 0.75rem 0.9rem;
        border-radius: 10px;
        border: 1px solid #cbd5e1;
        background: #ffffff;
        outline: none;
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
      }

      select:focus,
      input[type='search']:focus {
        border-color: #2563eb;
        box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
      }

      .checkbox {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        font-weight: 600;
        color: #1e293b;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IncidentFiltersComponent {
  @Input() search = '';
  @Input() showInactive = false;

  @Output() searchChange = new EventEmitter<string>();
  @Output() showInactiveChange = new EventEmitter<boolean>();

  onSearchChange(value: string): void {
    this.searchChange.emit(value);
  }

  onShowInactiveChange(value: boolean): void {
    this.showInactiveChange.emit(value);
  }
}
