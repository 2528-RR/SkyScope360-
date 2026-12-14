import { describe, expect, it } from 'vitest';
import { SiderealTime } from 'astronomy-engine';
import referenceJson from './reference.json';
import type { AstronomyReference, DailyEventReference, ObserverReference, PositionReference } from './reference-types';
import { classifyTwilight } from '../../src/astro/twilight';
import { horVectorToSceneVector, horizontalScreenX, horizontalToVector, type ObserverLocation, validateObserverLocation } from '../../src/astro/coords';
import { refractAltitude } from '../../src/astro/refraction';
import { getStarPosition, propagateStar, type StarRecord } from '../../src/astro/stars';
import { getMoonPosition } from '../../src/astro/moon';
import { getPlanetPosition, getSunPosition } from '../../src/astro/solarSystem';
import { getRiseSet, getTransit } from '../../src/astro/riseSet';
import { toAstroTime, toUtcDate } from '../../src/astro/time';

const reference = referenceJson as unknown as AstronomyReference;
const positionToleranceDeg = 0.1;
const riseSetToleranceMs = 2 * 60 * 1000;

function observerOf(observer: ObserverReference): ObserverLocation {
  return {
    latitudeDeg: observer.latitudeDeg,
    longitudeDeg: observer.longitudeDeg,
    heightMeters: observer.heightMeters,
  };
}

function localToUtc(localIso: string, offsetHours: number): Date {
  const [datePart, timePart] = localIso.split('T');
  if (!datePart || !timePart) throw new Error(`Expected local date-time, received ${localIso}`);
  return new Date(Date.parse(`${datePart}T${timePart}Z`) - offsetHours * 60 * 60 * 1000);
}

function localDayStartUtc(date: string, offsetHours: number): Date {
  return localToUtc(`${date}T00:00:00`, offsetHours);
}

function errorDeg(actual: number, expected: number): number {
  const difference = Math.abs(actual - expected) % 360;
  return Math.min(difference, 360 - difference);
}

function expectPosition(actual: { geometricAltitudeDeg: number; azimuthDeg: number }, expected: PositionReference): number {
  const altitudeError = Math.abs(actual.geometricAltitudeDeg - expected.altitudeDeg);
  const azimuthError = errorDeg(actual.azimuthDeg, expected.azimuthDeg);
  expect(altitudeError, `${expected.name} altitude error`).toBeLessThanOrEqual(positionToleranceDeg);
  expect(azimuthError, `${expected.name} azimuth error`).toBeLessThanOrEqual(positionToleranceDeg);
  return Math.max(altitudeError, azimuthError);
}

function circularHourDifference(hours: number): number {
  const wrapped = ((hours + 12) % 24 + 24) % 24 - 12;
  return Math.abs(wrapped);
}

function nearestTransit(starRaHours: number, observer: ObserverLocation, center: Date): Date {
  let best = center;
  let smallest = Number.POSITIVE_INFINITY;
  for (let minute = -720; minute <= 720; minute += 1) {
    const candidate = new Date(center.getTime() + minute * 60_000);
    const localSidereal = SiderealTime(candidate) + observer.longitudeDeg / 15;
    const difference = circularHourDifference(localSidereal - starRaHours);
    if (difference < smallest) {
      smallest = difference;
      best = candidate;
    }
  }
  return best;
}

describe('coordinate conventions and refraction', () => {
  it('maps north and east on the horizon to the project scene axes', () => {
    expect(horizontalToVector({ altitudeDeg: 0, azimuthDeg: 0 })).toEqual({ x: 0, y: 0, z: -1 });
    expect(horizontalToVector({ altitudeDeg: 0, azimuthDeg: 90 })).toEqual({ x: 1, y: 0, z: 0 });
    expect(horVectorToSceneVector({ x: 1, y: 0, z: 0 })).toEqual({ x: 0, y: 0, z: -1 });
    expect(horVectorToSceneVector({ x: 0, y: -1, z: 0 })).toEqual({ x: 1, y: 0, z: 0 });
  });

  it('enforces the documented observer latitude and longitude ranges', () => {
    expect(() => validateObserverLocation({ latitudeDeg: 90.01, longitudeDeg: 0, heightMeters: 0 })).toThrow(RangeError);
    expect(() => validateObserverLocation({ latitudeDeg: 0, longitudeDeg: -180.01, heightMeters: 0 })).toThrow(RangeError);
  });

  it('puts east on the left when facing south and on the right when facing north', () => {
    expect(horizontalScreenX(150, 180)).toBeLessThan(0);
    expect(horizontalScreenX(90, 0)).toBeGreaterThan(0);
  });

  it('lifts an object at the horizon and has negligible effect above 45 degrees', () => {
    expect(refractAltitude(0)).toBeGreaterThan(0.4);
    expect(refractAltitude(45) - 45).toBeLessThan(0.02);
    expect(refractAltitude(-1.01)).toBe(-1.01);
  });

  it('keeps timestamps in UTC when converting between Date and AstroTime', () => {
    const date = new Date('2026-12-15T13:14:00.000Z');
    expect(toUtcDate(toAstroTime(date)).getTime()).toBe(date.getTime());
  });
});

describe('star astrometry and orientation', () => {
  it('applies Barnard Star proper motion using the catalogue mu-alpha*cos(dec) convention', () => {
    const start = new Date('2000-01-01T12:00:00.000Z');
    const end = new Date(start.getTime() + 365.25 * 24 * 60 * 60 * 1000);
    const barnard: StarRecord = {
      id: 'Barnard',
      name: "Barnard's Star",
      raHours: reference.barnardsStarCatalogInput.raHours,
      decDeg: reference.barnardsStarCatalogInput.decDeg,
      pmRaCosDecMasPerYear: reference.barnardsStarProperMotionMasPerYear.pmRaCosDec,
      pmDecMasPerYear: reference.barnardsStarProperMotionMasPerYear.pmDec,
      magnitude: 9.5,
    };
    const before = propagateStar(barnard, start);
    const after = propagateStar(barnard, end);
    const raDeltaArcsec = (after.raHours - before.raHours) * 15 * 3600 * Math.cos(before.decDeg * Math.PI / 180);
    const decDeltaArcsec = (after.decDeg - before.decDeg) * 3600;
    const totalArcsec = Math.hypot(raDeltaArcsec, decDeltaArcsec);
    expect(totalArcsec).toBeCloseTo(reference.barnardsStarProperMotionMasPerYear.totalArcsecPerYear, 2);
  });

  it('places Polaris near the north celestial pole at 20, 40 and 60 degrees north, below the southern horizon', () => {
    for (const latitudeDeg of [20, 40, 60, -20]) {
      const observer: ObserverLocation = { latitudeDeg, longitudeDeg: 0, heightMeters: 0 };
      const star = reference.starCatalogInputs.find((entry) => entry.name === 'Polaris');
      if (!star) throw new Error('Missing Polaris catalogue input');
      const propagated = propagateStar(star, new Date('2026-01-01T00:00:00.000Z'));
      const transit = nearestTransit(propagated.raHours, observer, new Date('2026-01-01T00:00:00.000Z'));
      const position = getStarPosition(star, transit, observer);
      if (latitudeDeg > 0) {
        expect(Math.abs(position.geometricAltitudeDeg - latitudeDeg)).toBeLessThan(1);
      } else {
        expect(position.geometricAltitudeDeg).toBeLessThan(0);
      }
    }
  });

  it('keeps stars below the geometric horizon hidden', () => {
    const referenceCase = reference.snapshots.find((entry) => entry.city === 'Hyderabad' && entry.observation.name === 'shortly after sunset');
    if (!referenceCase) throw new Error('Missing Hyderabad reference snapshot');
    const star = reference.starCatalogInputs.find((entry) => entry.name === 'Sirius');
    if (!star) throw new Error('Missing Sirius catalogue input');
    const position = getStarPosition(star, new Date(referenceCase.observation.utc), observerOf(referenceCase.observer));
    expect(position.visible).toBe(false);
  });
});

describe('solar system and reference positions', () => {
  it('puts the Sun within one degree of zenith at equatorial local noon on the USNO equinox date', () => {
    const date = reference.marchEquinoxUtc.slice(0, 10);
    const observer = { latitudeDeg: 0, longitudeDeg: 0, heightMeters: 0 };
    const transit = getTransit('Sun', observer, new Date(`${date}T11:00:00.000Z`));
    const sun = getSunPosition(transit, observer);
    expect(Math.abs(90 - sun.geometricAltitudeDeg)).toBeLessThan(1);
  });

  it('matches independent star, Moon and Jupiter positions for all five cities at three times', () => {
    expect(reference.snapshots).toHaveLength(15);
    const errorsByCity = new Map<string, number[]>();
    const sirius = reference.starCatalogInputs.find((entry) => entry.name === 'Sirius');
    if (!sirius) throw new Error('Missing Sirius catalogue input');

    for (const snapshot of reference.snapshots) {
      const time = new Date(snapshot.observation.utc);
      const observer = observerOf(snapshot.observer);
      const star = getStarPosition(sirius, time, observer);
      const moon = getMoonPosition(time, observer);
      const jupiter = getPlanetPosition('Jupiter', time, observer);
      const errors = [
        expectPosition(star, snapshot.observation.star),
        expectPosition(moon, snapshot.observation.moon),
        expectPosition(jupiter, snapshot.observation.planet),
      ];
      expect(Number.isFinite(jupiter.magnitude)).toBe(true);
      errorsByCity.set(snapshot.city, [...(errorsByCity.get(snapshot.city) ?? []), ...errors]);
    }

    const rows = [...errorsByCity.entries()].map(([city, errors]) => ({
      city,
      snapshots: errors.length / 3,
      maxPositionErrorDeg: Math.max(...errors).toFixed(4),
      toleranceDeg: positionToleranceDeg.toFixed(1),
    }));
    console.table(rows);
  });
});

describe('Moon phase and rise/set references', () => {
  it('returns topocentric Moon data, varying diameter, libration, and Sun/Moon directions in one frame', () => {
    const sample = reference.snapshots[0];
    if (!sample) throw new Error('Missing reference snapshot');
    const moon = getMoonPosition(new Date(sample.observation.utc), observerOf(sample.observer));
    expect(moon.distanceAu).toBeGreaterThan(0);
    expect(moon.apparentDiameterDeg).toBeGreaterThan(0.4);
    expect(moon.apparentDiameterDeg).toBeLessThan(0.6);
    expect(Number.isFinite(moon.phaseAngleDeg)).toBe(true);
    expect(Number.isFinite(moon.libration.longitudeDeg)).toBe(true);
    expect(Number.isFinite(moon.libration.latitudeDeg)).toBe(true);
    for (const direction of [moon.sunDirection, moon.moonDirection, moon.brightLimbDirection]) {
      expect(Math.hypot(direction.x, direction.y, direction.z)).toBeCloseTo(1, 10);
    }
    const limbDotMoon = moon.brightLimbDirection.x * moon.moonDirection.x
      + moon.brightLimbDirection.y * moon.moonDirection.y
      + moon.brightLimbDirection.z * moon.moonDirection.z;
    expect(limbDotMoon).toBeCloseTo(0, 10);
    const limbDotSun = moon.brightLimbDirection.x * moon.sunDirection.x
      + moon.brightLimbDirection.y * moon.sunDirection.y
      + moon.brightLimbDirection.z * moon.sunDirection.z;
    expect(limbDotSun).toBeGreaterThan(0);
  });

  it('matches USNO illumination across ten dates spanning the lunar cycle', () => {
    expect(reference.moonDates.length).toBeGreaterThanOrEqual(10);
    for (const sample of reference.moonDates) {
      const time = localToUtc(sample.calculationLocalTime, sample.utcOffsetHours);
      const moon = getMoonPosition(time, observerOf(sample.observer));
      expect(Math.abs(moon.illuminationPercent - sample.illuminationPercent)).toBeLessThanOrEqual(1);
    }
  });

  it('matches USNO phase names on ten samples, including all four primary phases', () => {
    expect(reference.phaseNameSamples.length + reference.primaryPhases.length).toBeGreaterThanOrEqual(10);
    for (const sample of reference.phaseNameSamples) {
      const time = localToUtc(sample.calculationLocalTime, sample.utcOffsetHours);
      const moon = getMoonPosition(time, observerOf(sample.observer));
      expect(moon.phaseName.toLowerCase(), sample.date).toBe(normalizeUsnoPhase(sample.phase));
    }
    for (const phase of reference.primaryPhases) {
      const moon = getMoonPosition(new Date(phase.utc), { latitudeDeg: 0, longitudeDeg: 0, heightMeters: 0 });
      expect(moon.phaseName.toLowerCase(), phase.utc).toBe(normalizeUsnoPhase(phase.phase));
    }
  });

  it('returns the four USNO primary lunar phases at the reference instants', () => {
    expect(reference.primaryPhases).toHaveLength(4);
    for (const phase of reference.primaryPhases) {
      const moon = getMoonPosition(new Date(phase.utc), { latitudeDeg: 0, longitudeDeg: 0, heightMeters: 0 });
      expect(moon.phaseName.toLowerCase()).toBe(normalizeUsnoPhase(phase.phase));
    }
  });

  it('matches USNO Moon rise and set times and handles missing events', () => {
    for (const sample of reference.moonDates) {
      const observer = observerOf(sample.observer);
      const start = localDayStartUtc(sample.date, sample.utcOffsetHours);
      const rise = getRiseSet('Moon', observer, start, 'rise');
      const set = getRiseSet('Moon', observer, start, 'set');
      compareLocalEvent(rise, sample.moonriseLocal, sample.date, sample.utcOffsetHours);
      compareLocalEvent(set, sample.moonsetLocal, sample.date, sample.utcOffsetHours);
    }
  });
});

describe('Sun rise/set and twilight', () => {
  it('matches USNO sunrise and sunset in all five cities, including polar-day null events', () => {
    const cityEvents = reference.dailyEvents.filter((entry) => entry.city !== 'North Pole');
    expect(cityEvents).toHaveLength(5);
    for (const sample of cityEvents) {
      const observer = observerOf(sample.observer);
      const start = localDayStartUtc(sample.date, sample.utcOffsetHours);
      compareLocalEvent(getRiseSet('Sun', observer, start, 'rise'), sample.sunriseLocal, sample.date, sample.utcOffsetHours);
      compareLocalEvent(getRiseSet('Sun', observer, start, 'set'), sample.sunsetLocal, sample.date, sample.utcOffsetHours);
    }
    const polar: DailyEventReference | undefined = reference.dailyEvents.find((entry) => entry.city === 'North Pole');
    if (!polar) throw new Error('Missing USNO polar-day reference');
    const polarStart = localDayStartUtc(polar.date, polar.utcOffsetHours);
    expect(getRiseSet('Sun', observerOf(polar.observer), polarStart, 'rise')).toBeNull();
    expect(getRiseSet('Sun', observerOf(polar.observer), polarStart, 'set')).toBeNull();
  });

  it('classifies both sides of every twilight boundary', () => {
    expect(classifyTwilight(-0.832)).toBe('day');
    expect(classifyTwilight(-0.834)).toBe('civil');
    expect(classifyTwilight(-5.999)).toBe('civil');
    expect(classifyTwilight(-6.001)).toBe('nautical');
    expect(classifyTwilight(-11.999)).toBe('nautical');
    expect(classifyTwilight(-12.001)).toBe('astronomical');
    expect(classifyTwilight(-17.999)).toBe('astronomical');
    expect(classifyTwilight(-18.001)).toBe('night');
  });
});

function compareLocalEvent(actual: Date | null, localTime: string | undefined, localDate: string, offsetHours: number): void {
  if (!localTime) {
    expect(actual).toBeNull();
    return;
  }
  const expected = localToUtc(`${localDate}T${localTime}:00`, offsetHours);
  expect(actual).not.toBeNull();
  if (!actual) throw new Error('Expected an event time');
  expect(Math.abs(actual.getTime() - expected.getTime())).toBeLessThanOrEqual(riseSetToleranceMs);
}

function normalizeUsnoPhase(phase: string): string {
  return phase.toLowerCase().replace(/\s+moon$/, '');
}

