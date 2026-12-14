import { Body, Observer, SearchHourAngle, SearchRiseSet } from 'astronomy-engine';
import { type ObserverLocation, validateObserverLocation } from './coords';
import { toAstroTime, toUtcDate } from './time';

export type RiseSetBody = 'Sun' | 'Moon';
export type RiseSetEvent = 'rise' | 'set';
export type TransitEvent = 'upper' | 'lower';

const riseSetBodies: Record<RiseSetBody, Body> = { Sun: Body.Sun, Moon: Body.Moon };

export function getRiseSet(
  body: RiseSetBody,
  location: ObserverLocation,
  dateStart: Date,
  event: RiseSetEvent,
  limitDays = 1,
): Date | null {
  validateObserverLocation(location);
  if (!(limitDays > 0) || !Number.isFinite(limitDays)) {
    throw new RangeError('Rise/set search limit must be a positive number of days.');
  }
  const observer = new Observer(location.latitudeDeg, location.longitudeDeg, location.heightMeters);
  const result = SearchRiseSet(riseSetBodies[body], observer, event === 'rise' ? 1 : -1, toAstroTime(dateStart), limitDays);
  return result ? toUtcDate(result) : null;
}

export function getTransit(
  body: RiseSetBody,
  location: ObserverLocation,
  dateStart: Date,
  event: TransitEvent = 'upper',
  direction: 1 | -1 = 1,
): Date {
  validateObserverLocation(location);
  const observer = new Observer(location.latitudeDeg, location.longitudeDeg, location.heightMeters);
  const hourAngle = event === 'upper' ? 0 : 12;
  const result = SearchHourAngle(riseSetBodies[body], observer, hourAngle, toAstroTime(dateStart), direction);
  return toUtcDate(result.time);
}
