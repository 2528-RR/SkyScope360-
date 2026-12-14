import { SKY_CONFIG } from './skyConfig';

export type RGB = readonly [red: number, green: number, blue: number];

/** Approximate star limiting magnitude from solar altitude, with narrow smooth blends at twilight boundaries. */
export function getLimitingMagnitude(sunAltitudeDeg: number, moonIllumination = 0, moonAltitudeDeg = -90): number {
  if (!Number.isFinite(sunAltitudeDeg) || !Number.isFinite(moonIllumination) || !Number.isFinite(moonAltitudeDeg)) {
    throw new TypeError('Sky brightness inputs must be finite numbers.');
  }
  const base = getSolarMagnitudeLimit(sunAltitudeDeg);
  const moonAltitudeFactor = Math.sin(Math.max(0, Math.min(90, moonAltitudeDeg)) * Math.PI / 180);
  const moonReduction = SKY_CONFIG.fullMoonMagnitudeReduction
    * Math.max(0, Math.min(1, moonIllumination))
    * moonAltitudeFactor;
  return base - moonReduction;
}

export function getSolarMagnitudeLimit(sunAltitudeDeg: number): number {
  const limits = SKY_CONFIG.faintStarLimits;
  const blend = SKY_CONFIG.twilightBlendDegrees;
  if (sunAltitudeDeg >= blend) return limits.day;
  if (sunAltitudeDeg >= 0) return smoothBlend(sunAltitudeDeg / blend, limits.civilTwilight, limits.day);
  if (sunAltitudeDeg >= -6 + blend) return limits.civilTwilight;
  if (sunAltitudeDeg >= -6) return smoothBlend((sunAltitudeDeg + 6) / blend, limits.nauticalTwilight, limits.civilTwilight);
  if (sunAltitudeDeg >= -12 + blend) return limits.nauticalTwilight;
  if (sunAltitudeDeg >= -12) return smoothBlend((sunAltitudeDeg + 12) / blend, limits.astronomicalTwilight, limits.nauticalTwilight);
  if (sunAltitudeDeg >= -18 + blend) return limits.astronomicalTwilight;
  if (sunAltitudeDeg >= -18) return smoothBlend((sunAltitudeDeg + 18) / blend, limits.night, limits.astronomicalTwilight);
  return limits.night;
}

function smoothBlend(amount: number, lower: number, upper: number): number {
  const t = Math.max(0, Math.min(1, amount));
  const eased = t * t * (3 - 2 * t);
  return lower + (upper - lower) * eased;
}

/** Apparent magnitude after a simple extinction model; this is a visual approximation. */
export function getMagnitudeAfterExtinction(magnitude: number, altitudeDeg: number): number {
  if (!Number.isFinite(magnitude) || !Number.isFinite(altitudeDeg)) {
    throw new TypeError('Magnitude and altitude must be finite numbers.');
  }
  if (altitudeDeg >= 90) return magnitude;
  const sinAltitude = Math.sin(Math.max(3, altitudeDeg) * Math.PI / 180);
  const airmass = 1 / sinAltitude;
  const extinction = Math.min(SKY_CONFIG.maxExtinctionMagnitudes,
    Math.max(0, airmass - 1) * SKY_CONFIG.horizonExtinctionMagnitudePerAirmass);
  return magnitude + extinction;
}

/** Point diameter in CSS pixels, following square-root flux while keeping faint stars subpixel. */
export function starPointSize(magnitude: number): number {
  if (!Number.isFinite(magnitude)) throw new TypeError('Star magnitude must be finite.');
  const relativeFlux = Math.pow(10, -0.4 * magnitude);
  return Math.max(SKY_CONFIG.pointSizeMinimumPixels,
    Math.min(SKY_CONFIG.pointSizeMaximumPixels, SKY_CONFIG.pointSizeMinimumPixels + SKY_CONFIG.pointSizeFluxScale * Math.sqrt(relativeFlux)));
}

/** B-V to approximate blackbody RGB, desaturated toward white for visual plausibility. */
export function blackbodyStarColor(colorIndexBV: number): RGB {
  if (!Number.isFinite(colorIndexBV)) throw new TypeError('B-V colour index must be finite.');
  const bMinusV = Math.max(-0.4, Math.min(3.0, colorIndexBV));
  const temperatureKelvin = 4600 * (
    1 / (0.92 * bMinusV + 1.7)
    + 1 / (0.92 * bMinusV + 0.62)
  );
  const raw = blackbodyRgb(temperatureKelvin);
  const white = SKY_CONFIG.starWhiteDesaturation;
  return [
    raw[0] * (1 - white) + white,
    raw[1] * (1 - white) + white,
    raw[2] * (1 - white) + white,
  ];
}

function blackbodyRgb(kelvin: number): RGB {
  const temperature = Math.max(1000, Math.min(40000, kelvin)) / 100;
  const red = temperature <= 66 ? 255 : 329.698727446 * Math.pow(temperature - 60, -0.1332047592);
  const green = temperature <= 66
    ? 99.4708025861 * Math.log(temperature) - 161.1195681661
    : 288.1221695283 * Math.pow(temperature - 60, -0.0755148492);
  const blue = temperature >= 66
    ? 255
    : temperature <= 19
      ? 0
      : 138.5177312231 * Math.log(temperature - 10) - 305.0447927307;
  return [clampByte(red), clampByte(green), clampByte(blue)];
}

function clampByte(channel: number): number {
  return Math.max(0, Math.min(1, channel / 255));
}
