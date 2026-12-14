import { Body, Equator, Horizon, Illumination, Libration, Observer, MoonPhase } from 'astronomy-engine';
import { getSunPosition } from './solarSystem';
import { horizontalToVector, type HorizontalPosition, type ObserverLocation, type UnitVector, validateObserverLocation } from './coords';
import { refractAltitude } from './refraction';
import { toAstroTime } from './time';

export type MoonPhaseName =
  | 'new'
  | 'waxing crescent'
  | 'first quarter'
  | 'waxing gibbous'
  | 'full'
  | 'waning gibbous'
  | 'last quarter'
  | 'waning crescent';

export interface MoonPosition extends HorizontalPosition {
  name: 'Moon';
  altitudeDeg: number;
  geometricAltitudeDeg: number;
  apparentAltitudeDeg: number;
  azimuthDeg: number;
  distanceAu: number;
  phaseAngleDeg: number;
  phaseName: MoonPhaseName;
  illuminationPercent: number;
  apparentDiameterDeg: number;
  libration: { longitudeDeg: number; latitudeDeg: number };
  sunDirection: UnitVector;
  moonDirection: UnitVector;
  brightLimbDirection: UnitVector;
}

export function getMoonPosition(date: Date, location: ObserverLocation): MoonPosition {
  validateObserverLocation(location);
  const time = toAstroTime(date);
  const observer = new Observer(location.latitudeDeg, location.longitudeDeg, location.heightMeters);
  const equatorial = Equator(Body.Moon, time, observer, true, true);
  const horizontal = Horizon(time, observer, equatorial.ra, equatorial.dec);
  const geometricAltitudeDeg = horizontal.altitude;
  const apparentAltitudeDeg = refractAltitude(geometricAltitudeDeg);
  const illumination = Illumination(Body.Moon, time);
  const libration = Libration(time);
  const sun = getSunPosition(date, location);
  const moonDirection = horizontalToVector({ altitudeDeg: apparentAltitudeDeg, azimuthDeg: horizontal.azimuth });
  const sunDirection = horizontalToVector({ altitudeDeg: sun.apparentAltitudeDeg, azimuthDeg: sun.azimuthDeg });
  const dot = moonDirection.x * sunDirection.x + moonDirection.y * sunDirection.y + moonDirection.z * sunDirection.z;
  const brightLimb = normalize({
    x: sunDirection.x - dot * moonDirection.x,
    y: sunDirection.y - dot * moonDirection.y,
    z: sunDirection.z - dot * moonDirection.z,
  });
  return {
    name: 'Moon',
    altitudeDeg: apparentAltitudeDeg,
    geometricAltitudeDeg,
    apparentAltitudeDeg,
    azimuthDeg: horizontal.azimuth,
    distanceAu: equatorial.dist,
    phaseAngleDeg: illumination.phase_angle,
    phaseName: phaseName(MoonPhase(time)),
    illuminationPercent: illumination.phase_fraction * 100,
    apparentDiameterDeg: libration.diam_deg,
    libration: { longitudeDeg: libration.elon, latitudeDeg: libration.elat },
    sunDirection,
    moonDirection,
    brightLimbDirection: brightLimb,
  };
}

export function phaseName(elongationDeg: number): MoonPhaseName {
  const angle = ((elongationDeg % 360) + 360) % 360;
  if (angle < 22.5 || angle >= 337.5) return 'new';
  // Quarter names identify the USNO primary-phase instant; surrounding dates retain crescent/gibbous labels.
  if (Math.abs(angle - 90) <= 0.5) return 'first quarter';
  if (angle < 90) return 'waxing crescent';
  if (angle < 157.5) return 'waxing gibbous';
  if (angle < 202.5) return 'full';
  if (Math.abs(angle - 270) <= 0.5) return 'last quarter';
  if (angle < 270) return 'waning gibbous';
  return 'waning crescent';
}

function normalize(vector: UnitVector): UnitVector {
  const length = Math.hypot(vector.x, vector.y, vector.z);
  if (length === 0) return { x: 0, y: 0, z: 0 };
  return { x: vector.x / length, y: vector.y / length, z: vector.z / length };
}
