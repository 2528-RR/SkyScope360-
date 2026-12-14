import type { ObserverLocation } from '../astro/coords';

export interface SelectedPlace {
  name: string;
  observer: ObserverLocation;
  timeZone: string;
}

export interface CityPreset extends SelectedPlace {
  id: keyof typeof import('./strings').strings.cityNames;
}

export const CITY_PRESETS: readonly CityPreset[] = [
  { id: 'hyderabad', name: 'Hyderabad', observer: { latitudeDeg: 17.385, longitudeDeg: 78.4867, heightMeters: 0 }, timeZone: 'Asia/Kolkata' },
  { id: 'sydney', name: 'Sydney', observer: { latitudeDeg: -33.8688, longitudeDeg: 151.2093, heightMeters: 0 }, timeZone: 'Australia/Sydney' },
  { id: 'reykjavik', name: 'Reykjavik', observer: { latitudeDeg: 64.1466, longitudeDeg: -21.9426, heightMeters: 0 }, timeZone: 'Atlantic/Reykjavik' },
  { id: 'quito', name: 'Quito', observer: { latitudeDeg: -0.1807, longitudeDeg: -78.4678, heightMeters: 0 }, timeZone: 'America/Guayaquil' },
  { id: 'new-york', name: 'New York', observer: { latitudeDeg: 40.7128, longitudeDeg: -74.006, heightMeters: 0 }, timeZone: 'America/New_York' },
];
