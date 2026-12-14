/** Visual tuning values only; they approximate a dark rural sky and are not measured photometry. */
export const SKY_CONFIG = {
  faintStarLimits: {
    day: -3,
    civilTwilight: 1.5,
    nauticalTwilight: 3.5,
    astronomicalTwilight: 5.5,
    night: 6.5,
  },
  twilightBlendDegrees: 0.4,
  fullMoonMagnitudeReduction: 2,
  horizonExtinctionMagnitudePerAirmass: 0.2,
  maxExtinctionMagnitudes: 4,
  pointSizeMinimumPixels: 0.75,
  pointSizeMaximumPixels: 6,
  pointSizeFluxScale: 4.4,
  starWhiteDesaturation: 0.6,
  sceneRadius: 100,
  cameraFieldOfView: 70,
  cameraMinFieldOfView: 5,
  cameraMaxFieldOfView: 100,
  skyDprMaximum: 2,
} as const;
