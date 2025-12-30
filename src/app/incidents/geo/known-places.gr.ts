// Known places dictionary for quick resolution without external geocoding.
// NOTE: Add more as needed from your dataset (κλειστά διόδια, κόμβοι, τελωνεία κ.λπ.).

export interface KnownPlace {
  key: string;
  lat: number;
  lng: number;
}

export const KNOWN_PLACES: KnownPlace[] = [
  // Dataset-specific spots (ενδεικτικά)
  { key: 'ΔΙΟΔΙΑ ΜΑΛΓΑΡΩΝ', lat: 40.6607, lng: 22.6754 },
  { key: 'Α/Κ ΝΙΚΑΙΑΣ', lat: 39.6452, lng: 22.4114 },
  { key: 'Α/Κ ΝΟΤΙΟΣ ΚΑΤΕΡΙΝΗΣ', lat: 40.2585, lng: 22.4982 },
  { key: 'Α/Κ ΚΕΡΔΥΛΛΙΩΝ', lat: 40.7426, lng: 23.6433 },
  { key: 'ΚΟΜΒΟΣ ΓΛΑΥΚΟΥ', lat: 38.2213, lng: 21.7382 },
  { key: 'ΠΡΟΜΑΧΩΝΑΣ', lat: 41.3688, lng: 23.2731 },
  { key: 'ΕΥΖΩΝΩΝ', lat: 40.9897, lng: 22.5429 },
  { key: 'ΚΗΠΩΝ', lat: 40.8478, lng: 26.3652 },
  { key: 'ΟΡΜΕΝΙΟ', lat: 41.7321, lng: 26.2176 },
  { key: 'ΝΙΚΗΣ', lat: 40.8577, lng: 21.4095 },
  { key: 'ΣΙΑΤΙΣΤΑ', lat: 40.2611, lng: 21.5454 },

  // Major city fallbacks
  { key: 'ΘΕΣΣΑΛΟΝΙΚΗ', lat: 40.6401, lng: 22.9444 },
  { key: 'ΛΑΡΙΣΑ', lat: 39.639, lng: 22.4191 },
  { key: 'ΛΑΜΙΑ', lat: 38.901, lng: 22.434 },
  { key: 'ΠΑΤΡΑ', lat: 38.2466, lng: 21.7346 },
  { key: 'ΗΡΑΚΛΕΙΟ', lat: 35.3387, lng: 25.1442 },
  { key: 'ΙΩΑΝΝΙΝΑ', lat: 39.665, lng: 20.8537 },
  { key: 'ΚΟΖΑΝΗ', lat: 40.3006, lng: 21.7889 },
  { key: 'ΚΑΒΑΛΑ', lat: 40.9396, lng: 24.4018 },
  { key: 'ΣΕΡΡΕΣ', lat: 41.085, lng: 23.5497 },
  { key: 'ΚΙΛΚΙΣ', lat: 40.993, lng: 22.8743 },
  { key: 'ΒΕΡΟΙΑ', lat: 40.525, lng: 22.2031 },
  { key: 'ΚΑΤΕΡΙΝΗ', lat: 40.2696, lng: 22.5061 },
  { key: 'ΑΛΕΞΑΝΔΡΟΥΠΟΛΗ', lat: 40.8457, lng: 25.8745 },
  { key: 'ΞΑΝΘΗ', lat: 41.1362, lng: 24.886 },
  { key: 'ΚΟΜΟΤΗΝΗ', lat: 41.1172, lng: 25.4053 },
  { key: 'ΤΡΙΚΑΛΑ', lat: 39.5553, lng: 21.7672 },
  { key: 'ΚΑΡΔΙΤΣΑ', lat: 39.3648, lng: 21.9219 },
  { key: 'ΚΟΡΙΝΘΟΣ', lat: 37.9401, lng: 22.9513 },
  { key: 'ΑΘΗΝΑ', lat: 37.9838, lng: 23.7275 },
];
