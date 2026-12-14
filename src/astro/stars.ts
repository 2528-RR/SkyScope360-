import {
  Observer,
  Refraction,
  RotateVector,
  Rotation_EQJ_HOR,
  Vector,
} from 'astronomy-engine';
import { equatorialToUnitVector, horizontalFromHorVector, type ObserverLocation, validateObserverLocation } from './coords';
import { toAstroTime } from './time';

const j2000EpochMs = Date.UTC(2000, 0, 1, 12, 0, 0);
const millisecondsPerJulianYear = 365.25 * 24 * 60 * 60 * 1000;

export interface StarRecord {
  id?: string;
  name?: string;
  raHours: number;
  decDeg: number;
  /** Tangential right-ascension motion, mu-alpha*cos(dec), in milliarcseconds/year. */
  pmRaCosDecMasPerYear?: number;
  /** Declination motion in milliarcseconds/year. */
  pmDecMasPerYear?: number;
  magnitude?: number;
  colorIndexBV?: number;
  constellationCode?: string;
}

export interface StarPosition {
  id?: string;
  name?: string;
  geometricAltitudeDeg: number;
  apparentAltitudeDeg: number;
  azimuthDeg: number;
  visible: boolean;
}

export interface PropagatedEquatorialPosition {
  raHours: number;
  decDeg: number;
}

export function propagateStar(star: StarRecord, date: Date): PropagatedEquatorialPosition {
  validateStar(star);
  const years = (date.getTime() - j2000EpochMs) / millisecondsPerJulianYear;
  const decDeg = star.decDeg + (star.pmDecMasPerYear ?? 0) * years / 3_600_000;
  if (decDeg < -90 || decDeg > 90) {
    throw new RangeError(`Proper motion propagated ${star.name ?? star.id ?? 'star'} outside valid declination.`);
  }
  const cosDec = Math.cos(star.decDeg * Math.PI / 180);
  const raCosine = Math.abs(cosDec) < 1e-12 ? 0 : cosDec;
  const deltaRaHours = raCosine === 0
    ? 0
    : ((star.pmRaCosDecMasPerYear ?? 0) * years / raCosine / 3_600_000) / 15;
  return { raHours: ((star.raHours + deltaRaHours) % 24 + 24) % 24, decDeg };
}

export function getStarPosition(star: StarRecord, date: Date, observer: ObserverLocation): StarPosition {
  return getStarPositions([star], date, observer)[0]!;
}

/** Builds one EQJ-to-HOR matrix for the full frame, then applies it to every star. */
export function getStarPositions(stars: readonly StarRecord[], date: Date, observer: ObserverLocation): StarPosition[] {
  validateObserverLocation(observer);
  const astroTime = toAstroTime(date);
  const engineObserver = new Observer(observer.latitudeDeg, observer.longitudeDeg, observer.heightMeters);
  const rotation = Rotation_EQJ_HOR(astroTime, engineObserver);
  return stars.map((star) => {
    const equatorial = propagateStar(star, date);
    const direction = equatorialToUnitVector(equatorial.raHours, equatorial.decDeg);
    const hor = RotateVector(rotation, new Vector(direction.x, direction.y, direction.z, astroTime));
    const geometric = horizontalFromHorVector(hor);
    const apparentAltitudeDeg = geometric.altitudeDeg > -1
      ? geometric.altitudeDeg + Refraction('normal', geometric.altitudeDeg)
      : geometric.altitudeDeg;
    // Annual aberration can be omitted for the star field; it stays below display precision.
    return {
      ...(star.id === undefined ? {} : { id: star.id }),
      ...(star.name === undefined ? {} : { name: star.name }),
      geometricAltitudeDeg: geometric.altitudeDeg,
      apparentAltitudeDeg,
      azimuthDeg: geometric.azimuthDeg,
      visible: geometric.altitudeDeg >= 0,
    };
  });
}

function validateStar(star: StarRecord): void {
  equatorialToUnitVector(star.raHours, star.decDeg);
  if (star.pmRaCosDecMasPerYear !== undefined && !Number.isFinite(star.pmRaCosDecMasPerYear)) {
    throw new TypeError('RA proper motion must be a finite number of mas/year.');
  }
  if (star.pmDecMasPerYear !== undefined && !Number.isFinite(star.pmDecMasPerYear)) {
    throw new TypeError('Dec proper motion must be a finite number of mas/year.');
  }
}
