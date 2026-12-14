import { Body, Equator, Horizon, Illumination, Observer } from 'astronomy-engine';
import { validateObserverLocation, type HorizontalPosition, type ObserverLocation } from './coords';
import { refractAltitude } from './refraction';
import { toAstroTime } from './time';

export type PlanetName = 'Mercury' | 'Venus' | 'Mars' | 'Jupiter' | 'Saturn';
export type SolarSystemBody = 'Sun' | 'Moon' | PlanetName;

export interface CelestialPosition extends HorizontalPosition {
  name: SolarSystemBody;
  geometricAltitudeDeg: number;
  apparentAltitudeDeg: number;
  distanceAu: number;
  magnitude?: number;
}

const planetBodies: Record<PlanetName, Body> = {
  Mercury: Body.Mercury,
  Venus: Body.Venus,
  Mars: Body.Mars,
  Jupiter: Body.Jupiter,
  Saturn: Body.Saturn,
};

export function getSunPosition(date: Date, location: ObserverLocation): CelestialPosition {
  return getBodyPosition('Sun', date, location);
}

export function getPlanetPosition(name: PlanetName, date: Date, location: ObserverLocation): CelestialPosition {
  return getBodyPosition(name, date, location);
}

export function getBodyPosition(name: SolarSystemBody, date: Date, location: ObserverLocation): CelestialPosition {
  validateObserverLocation(location);
  const body = name === 'Sun' ? Body.Sun : name === 'Moon' ? Body.Moon : planetBodies[name];
  const time = toAstroTime(date);
  const observer = new Observer(location.latitudeDeg, location.longitudeDeg, location.heightMeters);
  const equatorial = Equator(body, time, observer, true, true);
  const horizontal = Horizon(time, observer, equatorial.ra, equatorial.dec);
  const geometricAltitudeDeg = horizontal.altitude;
  const apparentAltitudeDeg = refractAltitude(geometricAltitudeDeg);
  const magnitude = name === 'Sun' || name === 'Moon' ? undefined : Illumination(body, time).mag;
  return {
    name,
    altitudeDeg: apparentAltitudeDeg,
    geometricAltitudeDeg,
    apparentAltitudeDeg,
    azimuthDeg: horizontal.azimuth,
    distanceAu: equatorial.dist,
    ...(magnitude === undefined ? {} : { magnitude }),
  };
}
