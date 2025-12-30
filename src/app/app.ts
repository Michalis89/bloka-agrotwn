import { Component } from '@angular/core';
import { IncidentsComponent } from './incidents/incidents.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [IncidentsComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
