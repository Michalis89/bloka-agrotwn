import { Injectable } from '@angular/core';
import { Incident } from '../incident.model';
import { KNOWN_PLACES, KnownPlace } from './known-places.gr';

export interface ResolveResult {
  lat: number;
  lng: number;
  precision: 'exact' | 'known' | 'department';
}

@Injectable({
  providedIn: 'root',
})
export class GeoResolverService {
  private readonly placeIndex = KNOWN_PLACES;

  async resolve(incident: Incident): Promise<ResolveResult | null> {
    if (incident.lat != null && incident.lng != null) {
      return { lat: incident.lat, lng: incident.lng, precision: 'exact' };
    }

    const loc = this.normalize(this.sanitize(incident.location || ''));
    const dept = this.normalize(this.sanitize(incident.policeDepartment || ''));

    const byLoc = this.matchKnown(loc);
    if (byLoc) {
      return { lat: byLoc.lat, lng: byLoc.lng, precision: 'known' };
    }

    const byDept = this.matchKnown(dept);
    if (byDept) {
      return { lat: byDept.lat, lng: byDept.lng, precision: 'department' };
    }

    return null;
  }

  private matchKnown(normalizedText: string): KnownPlace | null {
    if (!normalizedText) {
      return null;
    }
    return (
      this.placeIndex.find((place) =>
        normalizedText.includes(this.normalize(place.key))
      ) || null
    );
  }

  sanitize(input: string): string {
    const tokens = [
      'Α/Κ',
      'ΚΟΜΒΟΣ',
      'Κ/Σ',
      'Χ/Θ',
      'ΧΛΜ',
      'ΑΥΤ/ΜΟΣ',
      'Ε.Ο.',
      'Π.Ε.Ο.',
      'Ν.Ε.',
      'ΕΓΝΑΤΙΑΣ ΟΔΟΥ',
      'ΡΕΥΜΑ',
      'ΕΞΟΔΟΣ',
      'ΕΙΣΟΔΟΣ',
    ];
    let value = input || '';
    value = value.replace(/\([^)]*\)/g, ' ');
    tokens.forEach((t) => {
      const pattern = new RegExp(t.replace(/\./g, '\\.'), 'gi');
      value = value.replace(pattern, ' ');
    });
    value = value.replace(/[0-9]+([.,]\d+)?/g, ' ');
    value = value.replace(/[+]/g, ' ');
    value = value.replace(/[.,/\\]/g, ' ');
    value = value.replace(/\s{2,}/g, ' ').trim();
    return value;
  }

  private normalize(value: string): string {
    return value
      .trim()
      .toUpperCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\p{L}\s]/gu, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }
}
