import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  OnChanges,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Incident } from '../../incident.model';
import { GeoResolverService } from '../../geo/geo-resolver.service';
import * as L from 'leaflet';

@Component({
  selector: 'app-incident-map',
  standalone: true,
  imports: [CommonModule],
  template: ` <div #mapContainer class="map"></div> `,
  styles: [
    `
      .map {
        width: 100%;
        height: 420px;
        border-radius: 14px;
        border: 1px solid #e2e8f0;
        box-shadow: 0 8px 20px rgba(15, 23, 42, 0.06);
      }

      @media (max-width: 720px) {
        .map {
          height: 300px;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IncidentMapComponent implements AfterViewInit, OnChanges {
  @Input() incidents: Incident[] = [];
  @ViewChild('mapContainer', { static: true })
  mapContainer!: ElementRef<HTMLDivElement>;

  private map?: L.Map;
  private readonly markers = new Map<string, L.Marker>();

  constructor(private readonly geoResolver: GeoResolverService) {}

  ngAfterViewInit(): void {
    this.initMap();
    this.syncMarkers();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['incidents'] && this.map) {
      this.syncMarkers();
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

  private syncMarkers(): void {
    const incidents = this.incidents || [];
    const seen = new Set<string>();

    const jobs = incidents.map(async (incident, index) => {
      const key = this.markerKey(incident, index);
      seen.add(key);

      const resolved = await this.geoResolver.resolve(incident);
      if (!resolved) {
        return;
      }

      incident.lat = resolved.lat;
      incident.lng = resolved.lng;
      incident.geoPrecision = resolved.precision;
      this.upsertMarker(key, resolved.lat, resolved.lng, incident);
    });

    Promise.all(jobs).then(() => this.fitBounds());

    Array.from(this.markers.keys()).forEach((key) => {
      if (!seen.has(key)) {
        const marker = this.markers.get(key);
        if (marker && this.map) {
          marker.removeFrom(this.map);
        }
        this.markers.delete(key);
      }
    });
  }

  private upsertMarker(
    key: string,
    lat: number,
    lng: number,
    incident: Incident
  ): void {
    if (!this.map) {
      return;
    }

    const icon = L.divIcon({
      className: 'incident-marker',
      html: `<div class="dot ${
        incident.roadStatus === 'closed' ? 'closed' : 'open'
      }"></div>`,
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    });

    const popup = this.buildPopup(incident);
    const existing = this.markers.get(key);
    if (existing) {
      existing.setLatLng([lat, lng]).setIcon(icon).setPopupContent(popup);
    } else {
      const marker = L.marker([lat, lng], { icon }).bindPopup(popup);
      marker.addTo(this.map);
      this.markers.set(key, marker);
    }
  }

  private buildPopup(incident: Incident): string {
    const police = incident.policeDepartment || '—';
    const loc = incident.location || '—';
    const status =
      incident.roadStatus === 'closed'
        ? '🔴 Κλειστός δρόμος'
        : '🟢 Ανοιχτός δρόμος';
    const accuracy =
      incident.geoPrecision === 'exact'
        ? 'Ακρίβεια: Ακριβές'
        : incident.geoPrecision === 'known' ||
          incident.geoPrecision === 'department'
        ? 'Ακρίβεια: Προσεγγιστικό'
        : '';
    return `
      <div class="popup">
        <div class="popup-title">${this.escape(police)}</div>
        <div class="popup-sub">${this.escape(loc)}</div>
        <div class="popup-meta">${this.escape(status)}</div>
        ${accuracy ? `<div class="popup-accuracy">${accuracy}</div>` : ''}
      </div>
    `;
  }

  private fitBounds(): void {
    if (!this.map || this.markers.size === 0) {
      return;
    }
    const bounds = L.latLngBounds([]);
    this.markers.forEach((marker) => bounds.extend(marker.getLatLng()));
    this.map.fitBounds(bounds, { padding: [24, 24], maxZoom: 12 });
  }

  private markerKey(incident: Incident, index: number): string {
    return incident.id || `${incident.location || 'loc'}-${index}`;
  }

  private escape(value: string): string {
    const div = document.createElement('div');
    div.textContent = value;
    return div.innerHTML;
  }
}
