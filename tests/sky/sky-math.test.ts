import { describe, expect, it } from 'vitest';
import { blackbodyStarColor, getLimitingMagnitude, getMagnitudeAfterExtinction, starPointSize } from '../../src/sky/skyMath';

describe('sky visibility and star appearance', () => {
  it('uses the specified limiting magnitudes from daylight through astronomical night', () => {
    expect(getLimitingMagnitude(1)).toBe(-3);
    expect(getLimitingMagnitude(-1)).toBe(1.5);
    expect(getLimitingMagnitude(-7)).toBe(3.5);
    expect(getLimitingMagnitude(-13)).toBe(5.5);
    expect(getLimitingMagnitude(-19)).toBe(6.5);
  });

  it('reduces the faint-star limit by up to two magnitudes for a full high Moon', () => {
    expect(getLimitingMagnitude(-19, 1, 90)).toBeCloseTo(4.5, 8);
    expect(getLimitingMagnitude(-19, 1, -5)).toBeCloseTo(6.5, 8);
    expect(getLimitingMagnitude(-19, 0.5, 30)).toBeLessThan(6.5);
  });

  it('makes bright stars larger and preserves warm and blue B-V hues', () => {
    expect(starPointSize(-1.44)).toBeGreaterThan(starPointSize(6.5));
    const betelgeuse = blackbodyStarColor(1.85);
    const rigel = blackbodyStarColor(-0.03);
    expect(betelgeuse[0]).toBeGreaterThan(betelgeuse[2]);
    expect(rigel[2]).toBeGreaterThan(rigel[0]);
    expect(betelgeuse.every((channel) => channel >= 0 && channel <= 1)).toBe(true);
  });

  it('dims stars more near the horizon than at the zenith', () => {
    expect(getMagnitudeAfterExtinction(2, 3)).toBeGreaterThan(getMagnitudeAfterExtinction(2, 45));
    expect(getMagnitudeAfterExtinction(2, 90)).toBe(2);
  });
});
