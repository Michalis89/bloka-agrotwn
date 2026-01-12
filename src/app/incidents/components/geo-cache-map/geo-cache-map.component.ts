import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  ViewEncapsulation,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import * as L from 'leaflet';
import { GeoCacheService, GeoMarker } from '../../geo/geo-cache.service';

@Component({
  selector: 'app-geo-cache-map',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './geo-cache-map.component.html',
  styleUrls: ['./geo-cache-map.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class GeoCacheMapComponent implements AfterViewInit, OnDestroy {
  @ViewChild('mapContainer', { static: true })
  mapContainer!: ElementRef<HTMLDivElement>;

  loading = true;
  markers: GeoMarker[] = [];
  validMarkersCount = 0;
  filteredMarkersCount = 0;
  closedCount = 0;
  openCount = 0;
  legendCollapsed = false;
  lastUpdateTime = '';
  activeFilters = new Set<'open' | 'closed'>(['open', 'closed']);

  private map?: L.Map;
  private markerLayer?: L.LayerGroup;
  private sub?: Subscription;

  constructor(
    private readonly geoCache: GeoCacheService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngAfterViewInit(): void {
    this.initMap();

    this.geoCache.getLastUpdate().subscribe({
      next: (lastUpdate) => {
        this.lastUpdateTime = lastUpdate || '29/12/2025 19:30';
        this.cdr.markForCheck();
      },
    });

    this.sub = this.geoCache.getMarkers().subscribe({
      next: (markers) => {
        console.log('Markers loaded:', markers.length);
        this.markers = markers;
        this.renderMarkers();
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Failed to load markers:', err);
        this.loading = false;
        this.cdr.markForCheck();
      },
      complete: () => {
        console.log('Marker loading complete');
      },
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    if (this.map) {
      this.map.remove();
    }
  }

  private initMap(): void {
    if (this.map) {
      return;
    }

    this.map = L.map(this.mapContainer.nativeElement, {
      zoomControl: true,
      attributionControl: false,
    }).setView([39.0742, 21.8243], 6);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(this.map);
  }

  private renderMarkers(): void {
    if (!this.map) {
      return;
    }

    if (this.markerLayer) {
      this.markerLayer.clearLayers();
    }
    this.markerLayer = L.layerGroup().addTo(this.map);

    const allValidMarkers = this.markers.filter(
      (m): m is GeoMarker & { lat: number; lng: number } =>
        m.lat != null && m.lng != null
    );
    this.closedCount = allValidMarkers.filter(
      (m) => m.roadStatus === 'closed'
    ).length;
    this.openCount = allValidMarkers.filter(
      (m) => m.roadStatus === 'open'
    ).length;

    const filteredAllMarkers = this.markers.filter((m) =>
      this.activeFilters.has(m.roadStatus as 'open' | 'closed')
    );
    this.filteredMarkersCount = filteredAllMarkers.length;

    const validMarkers = allValidMarkers.filter((m) =>
      this.activeFilters.has(m.roadStatus as 'open' | 'closed')
    );
    this.validMarkersCount = validMarkers.length;

    console.log(
      `Rendering ${validMarkers.length} valid markers out of ${this.markers.length} total`
    );
    this.cdr.markForCheck();

    const bounds = L.latLngBounds([]);
    validMarkers.forEach((m) => {
      const color = m.roadStatus === 'closed' ? '#dc2626' : '#16a34a';
      const icon = L.divIcon({
        className: 'geo-dot-icon',
        html: `<div class="dot" style="background: ${color}; box-shadow: 0 0 0 4px ${color}20;"></div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });
      const popup = this.buildPopup(m);
      const marker = L.marker([m.lat, m.lng], { icon }).bindPopup(popup);
      marker.addTo(this.markerLayer!);
      bounds.extend([m.lat, m.lng]);
    });

    if (validMarkers.length === 1) {
      this.map.setView(bounds.getCenter(), 12);
    } else if (validMarkers.length > 1) {
      this.map.fitBounds(bounds, { padding: [24, 24] });
    }

    this.map.invalidateSize();
  }

  private buildPopup(marker: GeoMarker): string {
    const extras: string[] = [];
    if (marker.region) extras.push(marker.region);
    if (marker.prefecture) extras.push(marker.prefecture);

    const statusBadge =
      marker.roadStatus === 'closed'
        ? '<span class="status-badge closed">ΚΛΕΙΣΤΟ</span>'
        : '<span class="status-badge open">ΑΝΟΙΧΤΟ</span>';

    let incidentInfo = '';
    if (marker.incident) {
      incidentInfo = `
        <div class="incident-info">
          ${
            marker.incident.startTime
              ? `<div class="start-time"><strong>Έναρξη:</strong> ${this.escape(
                  marker.incident.startTime
                )}</div>`
              : ''
          }
          ${
            marker.incident.trafficMeasures
              ? `<div class="traffic-measures"><strong>Κυκλοφοριακά Μέτρα:</strong> ${this.escape(
                  marker.incident.trafficMeasures
                )}</div>`
              : ''
          }
          ${
            marker.incident.status
              ? `<div class="incident-status"><strong>Κατάσταση:</strong> ${this.escape(
                  marker.incident.status
                )}</div>`
              : ''
          }
        </div>
      `;
    }

    return `
      <div class="popup">
        <div class="title">${this.escape(marker.label)}</div>
        ${statusBadge}
        ${
          extras.length
            ? `<div class="meta">${extras
                .map((e) => this.escape(e))
                .join(' • ')}</div>`
            : ''
        }
        ${
          marker.policeDepartment
            ? `<div class="department">${this.escape(
                marker.policeDepartment
              )}</div>`
            : ''
        }
        ${incidentInfo}
      </div>
    `;
  }

  private escape(value: string): string {
    const div = document.createElement('div');
    div.textContent = value;
    return div.innerHTML;
  }

  toggleLegend(): void {
    this.legendCollapsed = !this.legendCollapsed;
  }

  toggleFilter(filter: 'open' | 'closed'): void {
    if (this.activeFilters.has(filter)) {
      this.activeFilters.delete(filter);
    } else {
      this.activeFilters.add(filter);
    }
    this.renderMarkers();
  }

  isFilterActive(filter: 'open' | 'closed'): boolean {
    return this.activeFilters.has(filter);
  }
}
