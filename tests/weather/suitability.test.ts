import { describe, expect, it } from 'vitest';
import { scoreObservingConditions } from '../../src/weather/suitability';

describe('forecast-based observing estimate', () => {
  it('applies the documented cloud, visibility, Moon and twilight formula', () => {
    const result = scoreObservingConditions({ totalCloudPercent: 25, lowCloudPercent: 51, visibilityKm: 6, moonAboveHorizon: true, moonIlluminationPercent: 100, moonAltitudeDeg: 30, sunAltitudeDeg: -5 });
    expect(result.score).toBeCloseTo(52.5, 6);
    expect(result.rating).toBe('Not dark yet');
    expect(result.reasonCodes).toContain('low-cloud');
    expect(result.reasonCodes).toContain('poor-visibility');
  });

  it('clamps the score and returns Good, Fair and Poor ratings at the specified thresholds', () => {
    const base = { totalCloudPercent: 0, lowCloudPercent: 0, visibilityKm: 20, moonAboveHorizon: false, moonIlluminationPercent: 0, moonAltitudeDeg: -10, sunAltitudeDeg: -20 };
    expect(scoreObservingConditions(base).rating).toBe('Good');
    expect(scoreObservingConditions({ ...base, totalCloudPercent: 55 }).rating).toBe('Fair');
    expect(scoreObservingConditions({ ...base, totalCloudPercent: 70 }).rating).toBe('Poor');
    expect(scoreObservingConditions({ ...base, totalCloudPercent: 140 }).score).toBe(0);
  });

  it('covers eight independent handcrafted weather and sky cases', () => {
    const clear = { totalCloudPercent: 0, lowCloudPercent: 0, visibilityKm: 25, moonAboveHorizon: false, moonIlluminationPercent: 0, moonAltitudeDeg: 0, sunAltitudeDeg: -20 };
    const cases = [
      [clear, 'Good'],
      [{ ...clear, totalCloudPercent: 45 }, 'Fair'],
      [{ ...clear, totalCloudPercent: 70 }, 'Poor'],
      [{ ...clear, sunAltitudeDeg: -5 }, 'Not dark yet'],
      [{ ...clear, totalCloudPercent: 55, lowCloudPercent: 90 }, 'Poor'],
      [{ ...clear, totalCloudPercent: 55, visibilityKm: 2 }, 'Fair'],
      [{ ...clear, totalCloudPercent: 55, moonAboveHorizon: true, moonIlluminationPercent: 100, moonAltitudeDeg: 90 }, 'Poor'],
      [{ ...clear, totalCloudPercent: 100, lowCloudPercent: 100, visibilityKm: 0 }, 'Poor'],
    ] as const;
    for (const [input, rating] of cases) expect(scoreObservingConditions(input).rating).toBe(rating);
  });
});
