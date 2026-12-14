export interface ObserverReference {
  latitudeDeg: number;
  longitudeDeg: number;
  heightMeters: number;
}

export interface PositionReference {
  name: string;
  altitudeDeg: number;
  azimuthDeg: number;
  visualMagnitude?: number;
  convention: string;
}

export interface ObservationReference {
  name: string;
  localTime: string;
  utc: string;
  star: PositionReference;
  moon: PositionReference;
  planet: PositionReference;
}

export interface SnapshotReference {
  city: string;
  observer: ObserverReference;
  localDate: string;
  utcOffsetHours: number;
  observation: ObservationReference;
}

export interface DailyEventReference {
  city: string;
  date: string;
  observer: ObserverReference;
  utcOffsetHours: number;
  sunriseLocal?: string;
  sunsetLocal?: string;
  moonriseLocal?: string;
  moonsetLocal?: string;
}

export interface MoonDateReference {
  date: string;
  observer: ObserverReference;
  utcOffsetHours: number;
  calculationLocalTime: string;
  phase: string;
  illuminationPercent: number;
  moonriseLocal?: string;
  moonsetLocal?: string;
}

export interface StarCatalogInput {
  name: string;
  raHours: number;
  decDeg: number;
  pmRaCosDecMasPerYear: number;
  pmDecMasPerYear: number;
  magnitude?: number;
}

export interface AstronomyReference {
  retrievedAt: string;
  starCatalogInputs: StarCatalogInput[];
  polarisCatalogInput: StarCatalogInput;
  barnardsStarProperMotionMasPerYear: {
    pmRaCosDec: number;
    pmDec: number;
    totalArcsecPerYear: number;
  };
  barnardsStarCatalogInput: StarCatalogInput;
  snapshots: SnapshotReference[];
  dailyEvents: DailyEventReference[];
  moonDates: MoonDateReference[];
  phaseNameSamples: MoonDateReference[];
  primaryPhases: Array<{ phase: string; utc: string }>;
  marchEquinoxUtc: string;
}
