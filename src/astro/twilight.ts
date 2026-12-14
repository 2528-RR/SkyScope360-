export type TwilightStage = 'day' | 'civil' | 'nautical' | 'astronomical' | 'night';

export function classifyTwilight(sunAltitudeDeg: number): TwilightStage {
  if (!Number.isFinite(sunAltitudeDeg) || sunAltitudeDeg < -90 || sunAltitudeDeg > 90) {
    throw new RangeError('Sun altitude must be a finite angle in [-90, 90] degrees.');
  }
  if (sunAltitudeDeg > -0.833) return 'day';
  if (sunAltitudeDeg > -6) return 'civil';
  if (sunAltitudeDeg > -12) return 'nautical';
  if (sunAltitudeDeg > -18) return 'astronomical';
  return 'night';
}
