import { Refraction } from 'astronomy-engine';

const refractionCutoffDeg = -1;

export function refractAltitude(geometricAltitudeDeg: number): number {
  if (!Number.isFinite(geometricAltitudeDeg) || geometricAltitudeDeg < -90 || geometricAltitudeDeg > 90) {
    throw new RangeError('Altitude must be a finite angle in [-90, 90] degrees.');
  }
  if (geometricAltitudeDeg < refractionCutoffDeg) return geometricAltitudeDeg;
  return geometricAltitudeDeg + Refraction('normal', geometricAltitudeDeg);
}
